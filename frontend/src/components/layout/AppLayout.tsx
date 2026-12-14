import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import {
  getUserProfile,
  logoutUser,
  type UserProfile,
} from "../../services/authService";

import { ToastProvider } from "../../contexts/ToastContext.tsx";

import "../../styles/AppLayout.css";

function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadUserProfile = async () => {
      try {
        const profile = await getUserProfile();

        if (isMounted) {
          setUserProfile(profile);
        }
      } catch (error) {
        console.error("Unable to load user profile:", error);
      }
    };

    loadUserProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const openSidebar = () => {
    setIsSidebarOpen(true);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logoutUser();
  };

  return (
    <ToastProvider>
      <div className="app-layout">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          onLogout={handleLogout}
          userProfile={userProfile}
        />

        <div className="app-main">
          <Navbar onMenuClick={openSidebar} />

          <main className="app-content">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}

export default AppLayout;
