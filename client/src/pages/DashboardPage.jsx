import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Brand from "../components/Brand.jsx";
import { api } from "../api/client.js";
import { useAuth } from "../state/AuthContext.jsx";

export default function DashboardPage() {
  const { user, setUser } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [projectError, setProjectError] = useState("");
  const [repoPickerOpen, setRepoPickerOpen] = useState(false);
  const [repositories, setRepositories] = useState([]);
  const [repositoriesLoading, setRepositoriesLoading] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [creatingProject, setCreatingProject] = useState(false);
  const [pickerError, setPickerError] = useState("");
  const [contextProject, setContextProject] = useState(null);
  const [contextQuestion, setContextQuestion] = useState("");
  const [readmeUrl, setReadmeUrl] = useState("");
  const [contextResult, setContextResult] = useState(null);
  const [contextLoading, setContextLoading] = useState(false);
  const [contextError, setContextError] = useState("");
  const navigate = useNavigate();

  const loadProjects = useCallback(async () => {
    setProjectsLoading(true);
    try {
      const result = await api("/projects");
      setProjects(result.projects || []);
      setProjectError("");
    } catch (error) {
      setProjectError(error.message);
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function logout() {
    setLoggingOut(true);
    try {
      await api("/auth/logout", { method: "POST" });
    } catch { /* Clear local state even when the network is unavailable. */ }
    finally {
      setUser(null);
      navigate("/login", { replace: true });
    }
  }

  async function openRepoPicker() {
    setRepoPickerOpen(true);
    setSelectedRepo(null);
    setPickerError("");
    setRepositoriesLoading(true);
    try {
      const repos = await api("/projects/start-new-project", { method: "POST" });
      setRepositories(Array.isArray(repos) ? repos : []);
    } catch (error) {
      setPickerError(error.message);
    } finally {
      setRepositoriesLoading(false);
    }
  }

  async function createProject() {
    if (!selectedRepo) return;
    setCreatingProject(true);
    setPickerError("");
    try {
      const result = await api("/projects/create-new-project", {
        method: "POST",
        body: JSON.stringify({ repoId: selectedRepo.id }),
      });
      setProjects((current) => [result.project, ...current]);
      setRepoPickerOpen(false);
      setSelectedRepo(null);
    } catch (error) {
      setPickerError(error.message);
      if (error.status === 409) await loadProjects();
    } finally {
      setCreatingProject(false);
    }
  }

  async function generateContext() {
    if (!contextProject) return;
    setContextLoading(true);
    setContextError("");
    setContextResult(null);
    try {
      const result = await api(`/project-management/generate-contextByReadme/${contextProject._id}`, {
        method: "POST",
        body: JSON.stringify({ readmeUrl: readmeUrl.trim(), question: contextQuestion.trim() }),
      });
      setContextResult({ generatedContext: result.generatedContext, totalChunks: result.totalChunks, chunkSummaries: result.chunkSummaries });
    } catch (error) {
      setContextError(error.message);
    } finally {
      setContextLoading(false);
    }
  }

  const name = user?.username || user?.email?.split("@")[0] || "there";

  return <main className="dashboard-shell">
    <header className="dashboard-header">
      <Brand compact />
      <div className="dashboard-actions">
        <span className="dashboard-avatar">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" /> : name.charAt(0).toUpperCase()}</span>
        <span className="dashboard-name">{name}</span>
        <button className="logout-button" onClick={logout} disabled={loggingOut}>{loggingOut ? "Signing out…" : "Sign out"}</button>
      </div>
    </header>

    <section className="dashboard-content">
      <div className="dashboard-welcome">
        <p className="eyebrow">YOUR STUDIOO WORKSPACE</p>
        <h1>Welcome in, <em>{name}.</em></h1>
        <p>Your team’s work, context, and momentum — together in one place.</p>
      </div>

      <div className="profile-card">
        <div className="profile-heading"><div><span className="eyebrow">ACCOUNT</span><h2>Your profile</h2></div><span className="profile-status"><i /> Active</span></div>
        <div className="profile-row">
          {user?.avatarUrl ? <img className="profile-avatar" src={user.avatarUrl} alt="GitHub avatar" /> : <div className="profile-avatar profile-placeholder">{name.charAt(0).toUpperCase()}</div>}
          <div><strong>{user?.username || "Studioo member"}</strong><span>{user?.email || "Email unavailable"}</span></div>
        </div>
        <div className="profile-divider" />
        <div className="github-status-row"><div className="github-status-symbol">⌘</div><div className="github-status-copy"><strong>GitHub</strong><span>{user?.githubConnected ? (user.githubUsername ? `Connected as @${user.githubUsername}` : "Connected") : "Not connected yet"}</span></div>{user?.githubConnected ? <span className="connected-badge">Connected</span> : <button className="text-action" onClick={() => navigate("/connect-github")}>Connect GitHub <b>→</b></button>}</div>
      </div>

      <section className="projects-section" aria-labelledby="projects-heading">
        <div className="projects-heading">
          <div><p className="eyebrow">YOUR WORK</p><h2 id="projects-heading">Projects <span>{projects.length}</span></h2></div>
          <button className="primary-button new-project-button" onClick={openRepoPicker} disabled={!user?.githubConnected}>＋ Start a new project</button>
        </div>

        {projectError && <div className="form-alert" role="alert">{projectError}</div>}
        {projectsLoading ? <p className="projects-message">Loading your projects…</p> : projects.length ? <div className="project-grid">
          {projects.map((project) => <article className="project-card" key={project._id}>
            <div className="project-card-top"><span className="project-repo-icon">⌘</span><a href={project.githubRepoUrl} target="_blank" rel="noreferrer" aria-label={`Open ${project.githubRepoName} on GitHub`}>↗</a></div>
            <p className="project-repo-name">{project.githubRepoName}</p>
            <h3>{project.name}</h3>
            <p className="project-description">{project.description || "No description provided."}</p>
            <div className="project-meta">
              {project.language && <span><i className="language-dot" />{project.language}</span>}
              <span>{project.isPrivate ? "Private" : "Public"}</span>
              {project.defaultBranch && <span>⑂ {project.defaultBranch}</span>}
            </div>
            <div className="project-stats"><span>☆ {project.stars || 0}</span><span>⑂ {project.forks || 0} forks</span>{project.githubUpdatedAt && <span>Updated {new Date(project.githubUpdatedAt).toLocaleDateString()}</span>}</div>
            <button className="context-action" onClick={() => navigate(`/projects/${project._id}/kanban`)}>▦ Open Kanban board <b>→</b></button>
            <button className="context-action" onClick={() => { setContextProject(project); setReadmeUrl(""); setContextQuestion(""); setContextResult(null); setContextError(""); }}>✳ Generate project context <b>→</b></button>
          </article>)}
        </div> : <div className="workspace-empty project-empty"><div className="empty-illustration"><span>✳</span><i /><b /></div><h2>Your next project starts here.</h2><p>Choose a GitHub repository to give your work a home.</p><button className="text-action" onClick={openRepoPicker} disabled={!user?.githubConnected}>Choose a repository <b>→</b></button></div>}
      </section>
    </section>

    {repoPickerOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setRepoPickerOpen(false); }}>
      <section className="repo-modal" role="dialog" aria-modal="true" aria-labelledby="repo-modal-title">
        <div className="repo-modal-header"><div><p className="eyebrow">FROM YOUR GITHUB</p><h2 id="repo-modal-title">Choose a repository</h2></div><button className="modal-close" onClick={() => setRepoPickerOpen(false)} aria-label="Close">×</button></div>
        {pickerError && <div className="form-alert" role="alert">{pickerError}</div>}
        {repositoriesLoading ? <p className="projects-message">Loading your repositories…</p> : repositories.length ? <div className="repo-list">
          {repositories.map((repo) => {
            const alreadyAdded = projects.some((project) => String(project.githubRepoId) === String(repo.id));
            return <button type="button" className={`repo-option${selectedRepo?.id === repo.id ? " selected" : ""}`} key={repo.id} onClick={() => setSelectedRepo(repo)} disabled={alreadyAdded}>
            <span className="repo-option-mark">⌘</span><span className="repo-option-copy"><strong>{repo.full_name || repo.name}</strong><small>{repo.description || "No description provided."}</small><small>{[repo.language, repo.private ? "Private" : "Public", repo.default_branch && `Branch: ${repo.default_branch}`].filter(Boolean).join(" · ")}</small></span><span className="repo-radio">{alreadyAdded ? "Added" : selectedRepo?.id === repo.id ? "✓" : ""}</span>
            </button>;
          })}
        </div> : !pickerError && <p className="projects-message">No repositories were found for this GitHub installation.</p>}
        <div className="repo-modal-footer"><button className="secondary-button" onClick={() => setRepoPickerOpen(false)}>Cancel</button><button className="primary-button" onClick={createProject} disabled={!selectedRepo || creatingProject}>{creatingProject ? "Creating project…" : "Create project"}</button></div>
      </section>
    </div>}

    {contextProject && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !contextLoading) setContextProject(null); }}>
      <section className="context-modal" role="dialog" aria-modal="true" aria-labelledby="context-modal-title">
        <div className="repo-modal-header"><div><p className="eyebrow">BUILD YOUR PROJECT MEMORY</p><h2 id="context-modal-title">Generate context</h2><p className="context-repo-name">{contextProject.githubRepoName}</p></div><button className="modal-close" onClick={() => setContextProject(null)} aria-label="Close" disabled={contextLoading}>×</button></div>
        <p className="context-intro">Studioo will read and summarize the README in chunks, then build a project overview.</p>
        <div className="context-readme-panel"><label className="context-field" htmlFor="readme-url">README file URL</label><input id="readme-url" className="context-url-input" type="url" value={readmeUrl} onChange={(e) => setReadmeUrl(e.target.value)} placeholder="https://raw.githubusercontent.com/you/project/main/README.md" /><p>Use a raw.githubusercontent.com URL. README files over 2 MB are not supported.</p>
          <label className="context-field context-question-followup" htmlFor="context-question">Question or focus <span>Optional</span></label><textarea id="context-question" className="context-question" rows="2" value={contextQuestion} onChange={(e) => setContextQuestion(e.target.value)} placeholder="For example: explain the architecture and setup steps" />
        </div>
        {contextError && <div className="form-alert" role="alert">{contextError}</div>}
        {contextLoading && <p className="projects-message context-loading"><span className="spinner"/> Summarizing README chunks and preparing your project context…</p>}
        {contextResult && <div className="context-result" aria-live="polite"><h3>Project context</h3>{contextResult.generatedContext && <pre>{contextResult.generatedContext}</pre>}{Number.isFinite(contextResult.totalChunks) && <p className="context-chunk-count">Analyzed {contextResult.totalChunks} README {contextResult.totalChunks === 1 ? "chunk" : "chunks"}.</p>}</div>}
        <div className="repo-modal-footer"><button className="secondary-button" onClick={() => setContextProject(null)} disabled={contextLoading}>Close</button><button className="primary-button" onClick={generateContext} disabled={contextLoading || !readmeUrl.trim()}>{contextLoading ? "Generating…" : contextResult ? "Generate again" : "Generate context"}</button></div>
      </section>
    </div>}
  </main>;
}
