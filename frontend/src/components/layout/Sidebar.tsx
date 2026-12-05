import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  CalendarDays,
  StickyNote,
  UserRound,
  X,
  LogOut,
} from "lucide-react";

import "../../styles/Sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

const navigationItems = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Applications", path: "/applications", icon: BriefcaseBusiness },
  { label: "Interviews", path: "/interviews", icon: CalendarDays },
  { label: "Notes", path: "/notes", icon: StickyNote },
  { label: "Profile", path: "/profile", icon: UserRound },
];

function Sidebar({ isOpen, onClose, onLogout }: SidebarProps) {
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
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <div className="sidebar-logo">JN</div>
            <div className="sidebar-brand-text">
              <h2>CareerFlow</h2>
              <span>YOUR CAREER COMPANION</span>
            </div>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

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

          <p className="sidebar-copyright">
            © {new Date().getFullYear()} JN CareerFlow
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
