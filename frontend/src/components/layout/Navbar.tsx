import { useState } from "react";
import { Bell, Menu, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import GlobalSearch from "./GlobalSearch";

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
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const currentPage = pageDetails[location.pathname] || {
    title: "CareerFlow",
    subtitle: "Your career companion.",
  };

  const openSearch = () => {
    setIsSearchOpen(true);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
  };

  return (
    <>
      <header className="navbar">
        {/* Left Section */}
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

        {/* Right Section */}
        <div className="navbar-right">
          <button
            type="button"
            className="navbar-icon-button"
            onClick={openSearch}
            aria-label="Search"
            aria-expanded={isSearchOpen}
            aria-haspopup="dialog"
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

          {/* CareerFlow Brand */}
          <Link
            to="/dashboard"
            className="navbar-brand"
            aria-label="JN CareerFlow home"
            title="Go to Dashboard"
          >
            <div className="navbar-brand-logo">JN</div>

            <div className="navbar-brand-info">
              <span className="navbar-brand-name">CareerFlow</span>
              <span className="navbar-brand-tagline">
                YOUR CAREER COMPANION
              </span>
            </div>
          </Link>
        </div>
      </header>

      <GlobalSearch isOpen={isSearchOpen} onClose={closeSearch} />
    </>
  );
}

export default Navbar;
