import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Groups from "./pages/Groups.jsx";
import PlantTrees from "./pages/PlantTrees.jsx";
import SiteDetail from "./pages/SiteDetail.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";

// Every page except /login sits behind this gate.
function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="page narrow">Loading…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth />}>
          <Route path="/" element={<Home />} />
          <Route path="/groups" element={<Groups />} />
          <Route path="/plant" element={<PlantTrees />} />
          <Route path="/sites/:id" element={<SiteDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="*"
            element={<div className="page narrow"><h1>Page not found</h1><p><a href="/">Go to the dashboard</a></p></div>}
          />
        </Route>
      </Route>
    </Routes>
  );
}
