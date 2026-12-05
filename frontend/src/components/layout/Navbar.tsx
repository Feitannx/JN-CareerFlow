import { Menu, Bell, Search, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";
import "../../styles/Navbar.css";

interface NavbarProps {
  onMenuClick: () => void;
}

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/applications": "Applications",
  "/interviews": "Interviews",
  "/notes": "Notes",
  "/profile": "My Profile",
};

function Navbar({ onMenuClick }: NavbarProps) {
  const location = useLocation();

  const pageTitle = pageTitles[location.pathname] || "CareerFlow";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="navbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div className="navbar-heading">
          <h1>{pageTitle}</h1>
          <p>Welcome back! Here's your career overview.</p>
        </div>
      </div>

      <div className="navbar-right">
        <button
          className="navbar-icon-button"
          aria-label="Search"
          title="Search"
        >
          <Search size={19} />
        </button>

        <button
          className="navbar-icon-button notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div className="navbar-divider" />

        <button className="navbar-profile" aria-label="User profile">
          <div className="navbar-avatar">
            <UserRound size={19} />
          </div>

          <div className="navbar-profile-info">
            <span>My Account</span>
            <small>CareerFlow User</small>
          </div>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
