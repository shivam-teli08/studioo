import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./state/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import GitHubOnboardingPage from "./pages/GitHubOnboardingPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import KanbanPage from "./pages/KanbanPage.jsx";

function GuestOnly() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="page-loading"><span className="spinner"/>Loading your workspace…</div>;
  return user ? <Navigate to={user.githubConnected ? "/dashboard" : "/connect-github"} replace state={{ from: location.pathname }}/> : <Outlet/>;
}

export default function App() {
  return <Routes>
    <Route element={<GuestOnly/>}><Route path="/" element={<Navigate to="/login" replace/>}/><Route path="/login" element={<LoginPage/>}/><Route path="/signup" element={<SignupPage/>}/></Route>
    <Route element={<ProtectedRoute/>}><Route path="/connect-github" element={<GitHubOnboardingPage/>}/><Route path="/dashboard" element={<DashboardPage/>}/><Route path="/projects/:projectId/kanban" element={<KanbanPage/>}/></Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
