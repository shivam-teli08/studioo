import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
    name:{
        type: String,
        required:true,
    },
    description:{
        type: String,
        required:false,
    },
    owner:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required:true,
    },
    githubRepoName:{
        type: String,
        required:true,
    },
    githubRepoUrl:{
        type: String,
        required:true,
    },
    githubRepoId: {
        type: String,
        required: true,
    },
    language: {
        type: String,
        default: null,
    },
    isPrivate: {
        type: Boolean,
        default: false,
    },
    defaultBranch: {
        type: String,
        default: null,
    },
    stars: {
        type: Number,
        default: 0,
    },
    forks: {
        type: Number,
        default: 0,
    },
    githubCreatedAt: {
        type: Date,
        default: null,
    },
    githubUpdatedAt: {
        type: Date,
        default: null,
    },
    githubRepoData: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
    },
    isContextGenerated: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

projectSchema.index(
    { owner: 1, githubRepoId: 1 },
    { unique: true, partialFilterExpression: { githubRepoId: { $exists: true } } }
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
