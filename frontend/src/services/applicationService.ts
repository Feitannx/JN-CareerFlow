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

// Application filters
export interface ApplicationFilters {
  search?: string;
  status?: string;
  work_type?: string;
  ordering?: string;
}

// Paginated API response
export interface PaginatedApplications {
  count: number;
  next: string | null;
  previous: string | null;
  results: JobApplication[];
}

// Fetch all applications with optional search and filters
export const getApplications = async (
  filters: ApplicationFilters = {},
): Promise<JobApplication[] | PaginatedApplications> => {
  const response = await api.get<JobApplication[] | PaginatedApplications>(
    "/applications/",
    {
      params: filters,
    },
  );

  return response.data;
};

// Create an application
export const createApplication = async (
  data: ApplicationPayload,
): Promise<JobApplication> => {
  const response = await api.post<JobApplication>("/applications/", data);
  return response.data;
};

// Update an application
export const updateApplication = async (
  id: number,
  data: Partial<ApplicationPayload>,
): Promise<JobApplication> => {
  const response = await api.patch<JobApplication>(
    `/applications/${id}/`,
    data,
  );

  return response.data;
};

// Delete an application
export const deleteApplication = async (id: number): Promise<void> => {
  await api.delete(`/applications/${id}/`);
};

// Fetch every application, including results from subsequent pages.
export const getAllApplications = async (): Promise<JobApplication[]> => {
  const firstResponse = await api.get<JobApplication[] | PaginatedApplications>(
    "/applications/",
  );

  if (Array.isArray(firstResponse.data)) {
    return firstResponse.data;
  }

  const applications = [...firstResponse.data.results];
  let nextPage = firstResponse.data.next;

  while (nextPage) {
    const response = await api.get<PaginatedApplications>(nextPage);

    applications.push(...response.data.results);
    nextPage = response.data.next;
  }

  return applications;
};
