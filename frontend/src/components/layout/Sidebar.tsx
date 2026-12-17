import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  StickyNote,
  X,
  LogOut,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import type { UserProfile } from "../../services/authService";

import "../../styles/Sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  userProfile: UserProfile | null;
}

const navigationItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Applications", path: "/applications", icon: BriefcaseBusiness },
  { label: "Interviews", path: "/interviews", icon: CalendarDays },
  { label: "Notes", path: "/notes", icon: StickyNote },
];

function Sidebar({ isOpen, onClose, onLogout, userProfile }: SidebarProps) {
  const firstName = userProfile?.first_name?.trim() || "";
  const lastName = userProfile?.last_name?.trim() || "";

  const fullName =
    `${firstName} ${lastName}`.trim() ||
    userProfile?.email ||
    "CareerFlow User";

  const professionalTitle =
    userProfile?.professional_title?.trim() || "Complete your profile";

  const initials =
    `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || "U";

  return (
    <>
      {isOpen && (
        <button
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        {/* Sidebar Header */}
        <div className="sidebar-header">
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* User Account */}
        <NavLink
          to="/profile"
          className="sidebar-account"
          onClick={onClose}
          aria-label="View your profile"
        >
          <div className="sidebar-account-avatar">{initials}</div>

          <div className="sidebar-account-info">
            <span className="sidebar-account-name" title={fullName}>
              {fullName}
            </span>

            <small title={professionalTitle}>{professionalTitle}</small>
          </div>

          <ChevronRight className="sidebar-account-arrow" size={17} />
        </NavLink>

        {/* Navigation */}
        <div className="sidebar-navigation">
          <p className="sidebar-section-label">MENU</p>

          <nav>
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                  onClick={onClose}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div className="sidebar-footer-icon">✦</div>

            <p>Stay focused on your next opportunity.</p>

            <span>One step closer to your career goals.</span>
          </div>

          <button className="sidebar-logout-button" onClick={onLogout}>
            <LogOut size={18} />
            <span>Log Out</span>
          </button>

          {/* Privacy Policy Link */}
          <NavLink
            to="/privacy-policy"
            className="sidebar-privacy-link"
            onClick={onClose}
          >
            <ShieldCheck size={15} />
            <span>Privacy Policy</span>
          </NavLink>

          <p className="sidebar-copyright">
            © {new Date().getFullYear()} JN CareerFlow
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
