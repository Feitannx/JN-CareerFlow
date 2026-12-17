import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import LogoutConfirmationModal from "./LogoutConfirmationModal";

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

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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

  const openLogoutConfirmation = () => {
    console.log("Logout button clicked");

    setIsSidebarOpen(false);
    setIsLogoutModalOpen(true);
  };

  const closeLogoutConfirmation = () => {
    if (!isLoggingOut) {
      setIsLogoutModalOpen(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      await logoutUser();
    } catch (error) {
      console.error("Unable to log out:", error);
      setIsLoggingOut(false);
    }
  };

  console.log("Logout modal open:", isLogoutModalOpen);

  return (
    <ToastProvider>
      <div className="app-layout">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          onLogout={openLogoutConfirmation}
          userProfile={userProfile}
        />

        <div className="app-main">
          <Navbar onMenuClick={openSidebar} />

          <main className="app-content">
            <Outlet />
          </main>
        </div>
      </div>

      <LogoutConfirmationModal
        isOpen={isLogoutModalOpen}
        isLoggingOut={isLoggingOut}
        onCancel={closeLogoutConfirmation}
        onConfirm={handleLogout}
      />
    </ToastProvider>
  );
}

export default AppLayout;
