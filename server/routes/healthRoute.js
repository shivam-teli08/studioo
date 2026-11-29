import { Router } from "express";

const router = Router();

// health check route
router.get("/", (req, res) => {
  console.log("Health check route hit");
  res.status(200).json({ message: "Server is healthy" });
});

export default router;
