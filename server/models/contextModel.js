
import mongoose from "mongoose";

const contextSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
    },

    techStack: {
      type: String,
      required: true,
      trim: true,
    },

    architecture: {
      type: String,
      required: true,
      trim: true,
    },

    howToRun: {
      type: String,
      required: true,
      trim: true,
    },

    goals: {
      type: String,
      required: true,
      trim: true,
    },
    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    modelVersion:{
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Context = mongoose.model("Context", contextSchema);

export default Context;

