import "./config/loadEnv.js";
import mongoose from "mongoose";
import app from "./app.js";
import { connectRedis } from "./redis/client.js";

const PORT = process.env.PORT || 5001;
await connectRedis();
await mongoose.connect(process.env.MONGO_URI);
console.log("Connected to MongoDB");

app.listen(PORT, () => {
  console.log(`Studioo server is running on port ${PORT}`);
});
