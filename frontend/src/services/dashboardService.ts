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

export interface RecentApplication {
  id: number;
  job_title: string;
  company_name: string;
  status: string;
  date_applied: string | null;
  created_at: string;
}

export interface UpcomingInterview {
  id: number;
  job_application: number;
  job_title: string;
  company_name: string;
  interview_type: string;
  scheduled_date: string;
  scheduled_time: string | null;
  location: string;
  meeting_link: string;
  interviewer: string;
  status: string;
}

interface PaginatedApplications {
  count: number;
  next: string | null;
  previous: string | null;
  results: RecentApplication[];
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>(
    "/applications/dashboard-stats/",
  );

  return response.data;
};

export const getRecentApplications = async (): Promise<RecentApplication[]> => {
  const response = await api.get<RecentApplication[] | PaginatedApplications>(
    "/applications/?ordering=-created_at",
  );

  const data = response.data;

  return Array.isArray(data) ? data : data.results;
};

export const getUpcomingInterviews = async (): Promise<UpcomingInterview[]> => {
  const response = await api.get<
    UpcomingInterview[] | { results: UpcomingInterview[] }
  >("/interviews/");

  const data = response.data;
  const interviews = Array.isArray(data) ? data : data.results;

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  return interviews
    .filter(
      (interview) =>
        interview.status === "scheduled" && interview.scheduled_date >= today,
    )
    .sort((a, b) => {
      const dateA = `${a.scheduled_date}T${a.scheduled_time || "00:00:00"}`;
      const dateB = `${b.scheduled_date}T${b.scheduled_time || "00:00:00"}`;

      return dateA.localeCompare(dateB);
    })
    .slice(0, 5);
};
