import { Router } from "express";
import { checkGithubConnection } from "../middleware/connectedGithub.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { getShortLivedAccessToken } from "../github/getAccessToken.js";
import Project from "../models/projectSchema.js";

const router = Router();
router.use(requireAuth, checkGithubConnection);

router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ owner: req.userId }).sort({ createdAt: -1 });
    return res.json({ projects });
  } catch (error) {
    console.error("Unable to load projects:", error);
    return res.status(500).json({ error: "Unable to load projects" });
  }
});

router.post("/start-new-project", async (req, res) => {
  try {
    const accessToken = await getShortLivedAccessToken(req.userId);
    const repositories = [];
    for (let page = 1; ; page += 1) {
      const response = await fetch(
        `https://api.github.com/installation/repositories?per_page=100&page=${page}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
          },
        }
      );

      if (!response.ok) {
        return res.status(response.status).json({ error: "Unable to fetch GitHub repositories" });
      }

      const data = await response.json();
      repositories.push(...(data.repositories || []));
      if (!data.repositories || data.repositories.length < 100) break;
    }
    return res.json(repositories);
  } catch (error) {
    console.error("Unable to start project creation:", error);
    return res.status(error.status || 500).json({ error: error.message || "Unable to fetch repositories" });
  }
});

router.post("/create-new-project", async (req, res) => {
  try {
    const { repoId } = req.body;
    if (!repoId) {
      return res.status(400).json({ error: "repoId is required" });
    }

    const accessToken = await getShortLivedAccessToken(req.userId);
    const response = await fetch(`https://api.github.com/repositories/${encodeURIComponent(repoId)}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: "Unable to retrieve GitHub repository" });
    }

    const repo = await response.json();
    const existingProject = await Project.findOne({
      owner: req.userId,
      githubRepoId: String(repo.id),
    });
    if (existingProject) {
      return res.status(409).json({ error: "This repository is already a project", project: existingProject });
    }

    const project = await Project.create({
      name: repo.name,
      description: repo.description || "",
      owner: req.userId,
      githubRepoName: repo.full_name || repo.name,
      githubRepoUrl: repo.html_url,
      githubRepoId: String(repo.id),
      language: repo.language,
      isPrivate: repo.private,
      defaultBranch: repo.default_branch,
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      githubCreatedAt: repo.created_at,
      githubUpdatedAt: repo.updated_at,
      githubRepoData: repo,
    });


    return res.status(201).json({ message: "Project created successfully", project });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "This repository is already a project" });
    }
    console.error("Unable to create project:", error);
    return res.status(error.status || 500).json({ error: error.message || "Unable to create project" });
  }
});

export default router;
