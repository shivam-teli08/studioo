import User from "../models/user.js";

export async function checkGithubConnection(req, res, next) {
  if (!req.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const user = await User.findById(req.userId).select("githubConnected");
    if (!user || !user.githubConnected) {
      return res.status(403).json({ error: "GitHub account is not connected" });
    }

    return next();
  } catch (error) {
    console.error("GitHub connection check failed:", error);
    return res.status(500).json({ error: "Unable to verify GitHub connection" });
  }
}
