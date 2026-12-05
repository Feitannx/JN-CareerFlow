import api from "./api";

export interface DashboardStats {
  total_applications: number;
  wishlist: number;
  applied: number;
  assessment: number;
  interviews: number;
  offers_received: number;
  rejected: number;
  withdrawn: number;
  pending_applications: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>(
    "/applications/dashboard-stats/",
  );

  return response.data;
};
