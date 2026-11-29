
import { Router } from "express";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import User from "../models/user.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

const isProduction = process.env.NODE_ENV === "production";

const cookieBase = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
};

const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

function createSession(res, userId) {
  const token = jwt.sign(
    { userId: userId.toString() },
    process.env.SESSION_SECRET,
    { expiresIn: "7d" }
  );

  res.cookie("session", token, {
    ...cookieBase,
    maxAge: SESSION_DURATION,
  });
}

// 1. SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { email, username, password } = req.body;

    if (!email || !username || !password) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: "Password must contain at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        { username: normalizedUsername },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        error: "Email or username already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      email: normalizedEmail,
      username: normalizedUsername,
      password: hashedPassword,
      githubConnected: false,
    });

    // Log in the newly registered user.
    // This session identifies which account will connect to GitHub.
    createSession(res, newUser._id);

    return res.status(201).json({
      message: "Signup successful",
      user: {
        id: newUser._id,
        email: newUser.email,
        username: newUser.username,
        githubConnected: newUser.githubConnected,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Email or username already exists",
      });
    }

    console.error("Signup error:", err);

    return res.status(500).json({
      error: "Unable to create account",
    });
  }
});

// 2. NORMAL EMAIL/PASSWORD LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user || !user.password) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    createSession(res, user._id);

    return res.json({
      message: "Login successful",
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        githubConnected: user.githubConnected,
      },
    });
  } catch (err) {
    console.error("Login error:", err);

    return res.status(500).json({
      error: "Unable to log in",
    });
  }
});

// 3. START GITHUB CONNECTION
// The user must already have an authenticated application session.
router.get("/github", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    if (user.githubConnected) {
      return res.status(409).json({
        error: "GitHub is already connected",
      });
    }

    const state = crypto.randomBytes(32).toString("hex");

    // Bind the OAuth state to the current MongoDB user.
    // Store the state in an HTTP-only cookie.
    res.cookie("oauth_state", state, {
      ...cookieBase,
      maxAge: 10 * 60 * 1000,
    });

    const redirectUri = process.env.GITHUB_CALLBACK_URL;

    if (!redirectUri) {
      return res.status(500).json({
        error: "GitHub callback URL is not configured",
      });
    }

    const params = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      redirect_uri: redirectUri,
      state,
      scope: "read:user",
    });

    return res.redirect(
      `https://github.com/login/oauth/authorize?${params}`
    );
  } catch (err) {
    console.error("GitHub authorization error:", err);

    return res.status(500).json({
      error: "Unable to start GitHub authorization",
    });
  }
});

// 4. GITHUB OAUTH CALLBACK
router.get("/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    const savedState = req.cookies?.oauth_state;

    // Validate the OAuth state.
    if (
      typeof code !== "string" ||
      typeof state !== "string" ||
      !savedState ||
      state !== savedState
    ) {
      return res.status(400).json({
        error: "Invalid OAuth state or authorization code",
      });
    }

    // Clear the temporary state cookie.
    res.clearCookie("oauth_state", cookieBase);

    // Recover the application user from their existing session.
    const sessionToken = req.cookies?.session;

    if (!sessionToken) {
      return res.status(401).json({
        error: "Please log in before connecting GitHub",
      });
    }

    let payload;

    try {
      payload = jwt.verify(
        sessionToken,
        process.env.SESSION_SECRET
      );
    } catch {
      return res.status(401).json({
        error: "Invalid or expired session",
      });
    }

    const userId = payload.userId;

    if (!userId) {
      return res.status(401).json({
        error: "Invalid session",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({
        error: "Application user not found",
      });
    }

    if (user.githubConnected) {
      return res.redirect(
        `${process.env.CLIENT_URL}/dashboard`
      );
    }

    // Exchange the temporary GitHub code for an access token.
    const tokenResponse = await fetch(
      "https://github.com/login/oauth/access_token",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: process.env.GITHUB_CLIENT_ID,
          client_secret: process.env.GITHUB_CLIENT_SECRET,
          code,
          redirect_uri: process.env.GITHUB_CALLBACK_URL,
        }),
      }
    );

    if (!tokenResponse.ok) {
      throw new Error("GitHub token exchange failed");
    }

    const tokenData = await tokenResponse.json();

    if (!tokenData.access_token) {
      return res.status(400).json({
        error: "Unable to obtain GitHub access token",
      });
    }

    // Fetch the authenticated GitHub profile.
    const profileResponse = await fetch(
      "https://api.github.com/user",
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "Studioo",
        },
      }
    );

    if (!profileResponse.ok) {
      throw new Error("Unable to retrieve GitHub profile");
    }

    const gh = await profileResponse.json();

    if (!gh.id || !gh.login) {
      throw new Error("GitHub returned an invalid profile");
    }

    const githubId = String(gh.id);

    // Prevent the same GitHub account from being linked
    // to a different application user.
    const alreadyLinked = await User.findOne({
      githubId,
      _id: { $ne: user._id },
    });

    if (alreadyLinked) {
      return res.status(409).json({
        error: "This GitHub account is linked to another user",
      });
    }

    // Update the EXISTING MongoDB user.
    // Do not create a separate user with upsert.
    user.githubId = githubId;
    user.githubUsername = gh.login;
    user.avatarUrl = gh.avatar_url;
    user.githubConnected = true;
    console.log("GitHub access token:", tokenData.access_token);
    // GitHub OAuth is complete. The existing application
    // getting installation ID first 
    const installationIdResponse = await fetch(
      `https://api.github.com/user/installations`,
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "User-Agent": "studioo-dev",
        },
      }
    );
    if (!installationIdResponse.ok) {
      throw new Error("Unable to retrieve GitHub installation ID");
    }
    const installationId = await installationIdResponse.json();
    console.log("GitHub installation ID response:", installationId);
    if (!installationId || !installationId.installations || installationId.installations.length === 0) {
      if (installationId.installations.length === 0) {
    return res.redirect(
      `https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new`
    );  
  }
      throw new Error("GitHub returned an invalid installation ID");
    }
    // saving the installation ID to the user model
    user.installationId = installationId.installations[0].id;
    await user.save();
    // session is still valid, so no new session is required.
    return res.redirect(
      `${process.env.CLIENT_URL}/dashboard`
    );
  } catch (err) {
    console.error("GitHub callback error:", err);

    return res.status(500).json({
      error: "GitHub connection failed",
    });
  }
});

// 5. GET CURRENT LOGGED-IN USER
router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password");

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    return res.json({ user });
  } catch (err) {
    console.error("Get user error:", err);

    return res.status(500).json({
      error: "Unable to retrieve user",
    });
  }
});

// 6. LOGOUT
router.post("/logout", (req, res) => {
  res.clearCookie("session", cookieBase);

  return res.json({
    message: "Logged out successfully",
  });
});

export default router;
