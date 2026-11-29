
import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  const token = req.cookies?.session;

  if (!token) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  try {
    const payload = jwt.verify(
      token,
      process.env.SESSION_SECRET
    );

    if (
      typeof payload === "string" ||
      !payload.userId
    ) {
      return res.status(401).json({
        error: "Invalid session",
      });
    }

    req.userId = payload.userId;

    return next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired session",
    });
  }
}
