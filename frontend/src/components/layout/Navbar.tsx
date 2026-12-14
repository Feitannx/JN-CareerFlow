import { useCallback, useEffect, useState } from "react";
import { Bell, Menu, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

import GlobalSearch from "./GlobalSearch";
import NotificationPanel from "./NotificationPanel";

import { getUnreadNotificationCount } from "../../services/notificationService";

import "../../styles/Navbar.css";

interface NavbarProps {
  onMenuClick: () => void;
}

const pageDetails: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Here's an overview of your career journey.",
  },
  "/applications": {
    title: "Applications",
    subtitle: "Keep track of your job applications.",
  },
  "/interviews": {
    title: "Interviews",
    subtitle: "Manage your upcoming interviews.",
  },
  "/notes": {
    title: "Notes",
    subtitle: "Keep your thoughts and career notes organized.",
  },
  "/profile": {
    title: "My Profile",
    subtitle: "Manage your personal and professional information.",
  },
};

function Navbar({ onMenuClick }: NavbarProps) {
  const location = useLocation();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const currentPage = pageDetails[location.pathname] ?? {
    title: "JN CareerFlow",
    subtitle: "Your career journey, organized.",
  };

  const refreshUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to load unread notification count:", error);
    }
  }, []);

  // Load the initial unread count asynchronously.
  useEffect(() => {
    let isMounted = true;

    const loadUnreadCount = async () => {
      try {
        const count = await getUnreadNotificationCount();

        if (isMounted) {
          setUnreadCount(count);
        }
      } catch (error) {
        console.error("Failed to load unread notification count:", error);
      }
    };

    void loadUnreadCount();

    const interval = window.setInterval(() => {
      void loadUnreadCount();
    }, 60000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // Refresh the unread count when the browser tab becomes visible.
  useEffect(() => {
    let isMounted = true;

    const handleVisibilityChange = async () => {
      if (document.visibilityState !== "visible") {
        return;
      }

      try {
        const count = await getUnreadNotificationCount();

        if (isMounted) {
          setUnreadCount(count);
        }
      } catch (error) {
        console.error("Failed to refresh notification count:", error);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const openSearch = () => {
    setIsSearchOpen(true);
    setIsNotificationOpen(false);
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
  };

  const toggleNotifications = () => {
    setIsNotificationOpen((previous) => !previous);
    setIsSearchOpen(false);
  };

  const closeNotifications = () => {
    setIsNotificationOpen(false);
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-left">
          <button
            type="button"
            className="navbar-menu-button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
          >
            <Menu size={21} />
          </button>

          <div className="navbar-page-info">
            <h1>{currentPage.title}</h1>
            <p>{currentPage.subtitle}</p>
          </div>
        </div>

        <div className="navbar-right">
          <button
            type="button"
            className="navbar-search-button"
            onClick={openSearch}
            aria-label="Search"
            aria-haspopup="dialog"
            aria-expanded={isSearchOpen}
          >
            <Search size={18} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>

          <div className="navbar-notification-wrapper">
            <button
              type="button"
              className={`navbar-notification-button ${
                isNotificationOpen ? "active" : ""
              }`}
              onClick={toggleNotifications}
              aria-label={`Notifications${
                unreadCount > 0 ? `, ${unreadCount} unread` : ""
              }`}
              aria-haspopup="dialog"
              aria-expanded={isNotificationOpen}
            >
              <Bell size={20} />

              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <NotificationPanel
                onClose={closeNotifications}
                onUnreadCountChange={setUnreadCount}
                onRefreshUnreadCount={refreshUnreadCount}
              />
            )}
          </div>

          <div className="navbar-divider" />

          <Link to="/dashboard" className="navbar-brand">
            <span className="navbar-brand-initials">JN</span>

            <span className="navbar-brand-text">
              <strong>JN</strong>
              <span>CareerFlow</span>
            </span>
          </Link>
        </div>
      </header>

      <GlobalSearch isOpen={isSearchOpen} onClose={closeSearch} />
    </>
  );
}

export default Navbar;
