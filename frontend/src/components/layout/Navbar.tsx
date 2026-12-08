import { Menu, Bell, Search, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";

import "../../styles/Navbar.css";

interface NavbarProps {
  onMenuClick: () => void;
}

const pageDetails: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Your career journey at a glance.",
  },
  "/applications": {
    title: "Applications",
    subtitle: "Keep track of your job applications.",
  },
  "/interviews": {
    title: "Interviews",
    subtitle: "Stay organized and prepared for your interviews.",
  },
  "/notes": {
    title: "Notes",
    subtitle: "Keep your career notes and reminders organized.",
  },
  "/profile": {
    title: "My Profile",
    subtitle: "Manage your personal and professional information.",
  },
};

function Navbar({ onMenuClick }: NavbarProps) {
  const location = useLocation();

  const currentPage = pageDetails[location.pathname] || {
    title: "CareerFlow",
    subtitle: "Your career companion.",
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="navbar-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          title="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div className="navbar-heading">
          <h1>{currentPage.title}</h1>
          <p>{currentPage.subtitle}</p>
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="navbar-icon-button"
          aria-label="Search"
          title="Search"
        >
          <Search size={19} />
        </button>

        <button
          type="button"
          className="navbar-icon-button notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div className="navbar-divider" />

        <button
          type="button"
          className="navbar-profile"
          aria-label="User account"
          title="My Account"
        >
          <div className="navbar-avatar">
            <UserRound size={20} />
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
