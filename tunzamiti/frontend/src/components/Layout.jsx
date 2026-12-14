import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import TreeIcon from "./TreeIcon.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark"><TreeIcon /></span>
            TunzaMiti
          </Link>
          {user && (
            <>
              <nav aria-label="Main">
                <NavLink to="/" end>Dashboard</NavLink>
                <NavLink to="/groups">Groups</NavLink>
                <NavLink to="/plant">Plant trees</NavLink>
                <NavLink to="/about">About</NavLink>
                <NavLink to="/contact">Contact</NavLink>
              </nav>
              <div className="account">
                <span className="who">{user.username}</span>
                <button
                  className="btn btn-outline"
                  onClick={async () => { await logout(); navigate("/login"); }}
                >
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      <main id="main"><Outlet /></main>

    </>
  );
}
