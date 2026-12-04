import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute() {
  const accessToken = sessionStorage.getItem("accessToken");
  const location = useLocation();

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
