import api from "./api";

// Application status options
export type ApplicationStatus =
  | "wishlist"
  | "applied"
  | "assessment"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

// Work arrangement options
export type WorkType = "not_specified" | "remote" | "hybrid" | "onsite";

// Application data returned by the API
export interface JobApplication {
  id: number;
  job_title: string;
  company_name: string;
  location: string;
  job_url: string;
  job_description: string;
  work_type: WorkType;
  status: ApplicationStatus;
  salary_min: string | null;
  salary_max: string | null;
  salary_currency: string;
  date_applied: string | null;
  created_at: string;
  updated_at: string;
}

// Data sent when creating or updating an application
export type ApplicationPayload = Omit<
  JobApplication,
  "id" | "created_at" | "updated_at"
>;

// Fetch all applications
export interface ApplicationFilters {
  search?: string;
  status?: string;
  work_type?: string;
  ordering?: string;
}

// Fetch applications with optional search and filters
export const getApplications = async (filters: ApplicationFilters = {}) => {
  const response = await api.get("/applications/", {
    params: filters,
  });

  return response.data;
};

// Create an application
export const createApplication = async (data: ApplicationPayload) => {
  const response = await api.post("/applications/", data);
  return response.data;
};

// Update an application
export const updateApplication = async (
  id: number,
  data: Partial<ApplicationPayload>,
) => {
  const response = await api.patch(`/applications/${id}/`, data);
  return response.data;
};

// Delete an application
export const deleteApplication = async (id: number) => {
  const response = await api.delete(`/applications/${id}/`);
  return response.data;
};
