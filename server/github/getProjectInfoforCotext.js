import { getShortLivedAccessToken } from './getAccessToken.js';

const API_ROOT = "https://api.github.com/repos";
const API_HEADERS = (accessToken) => ({
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
});

async function getRepositoryData(userId, owner, repo, path, label) {
    if (!owner || !repo) {
        const error = new Error("Repository owner and name are required");
        error.status = 400;
        throw error;
    }

    const accessToken = await getShortLivedAccessToken(userId);
    const response = await fetch(`${API_ROOT}/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${path}`, {
        method: "GET",
        headers: API_HEADERS(accessToken),
    });

    if (!response.ok) {
        const error = new Error(`GitHub ${label} request failed with status ${response.status}`);
        error.status = response.status;
        throw error;
    }
    return response.json();
}

export async function getProjectReadmeInfo(projectId, userId, owner, repo) {
    if(!projectId) {
        const error = new Error("Project ID is required");
        error.status = 400;
        throw error;
    }
    try {
        return await getRepositoryData(userId, owner, repo, "readme", "readme");
    } catch (error) {
        if (error.status === 404) return { message: "No README is available for this repository." };
        throw error;
    }
}

export async function getFileTreeInfo(projectId, userId, owner, repo) {
    return getRepositoryData(userId, owner, repo, "git/trees/HEAD?recursive=1", "file tree");
}

export async function getLanguagesInfo(projectId, userId, owner, repo) {
    return getRepositoryData(userId, owner, repo, "languages", "languages");
}

export async function getRecentCommitsInfo(projectId, userId, owner, repo) {
    return getRepositoryData(userId, owner, repo, "commits?per_page=30", "recent commits");
}

export async function getOpenIssuesInfo(projectId, userId, owner, repo) {
    const issues = await getRepositoryData(userId, owner, repo, "issues?state=open&per_page=100", "open issues");
    return issues.filter((issue) => !issue.pull_request);
}
