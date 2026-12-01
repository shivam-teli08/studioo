import "./config/loadEnv.js";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import healthRoute from "./routes/healthRoute.js";
import authRoute from "./routes/projectAuth.js";
import projectCreationRoute from "./routes/projectCreation.js";
import projectManagementRoute from "./routes/projectmanagement.js";
import kanbanManagementRoute from "./routes/kanbanManagement.js";

const app = express();
const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/health", healthRoute);
app.use("/auth", authRoute);
app.use("/projects", projectCreationRoute);
app.use("/project-management", projectManagementRoute);
app.use("/projects", kanbanManagementRoute);

export default app;
