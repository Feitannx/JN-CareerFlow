import api from "./api";

export interface Interview {
  id: number;
  user: number;
  job_application: number;
  job_title: string;
  company_name: string;
  interview_type: string;
  scheduled_date: string;
  scheduled_time: string | null;
  location: string;
  meeting_link: string;
  interviewer: string;
  notes: string;
  status: "scheduled" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
}

export interface InterviewData {
  job_application: number;
  interview_type: string;
  scheduled_date: string;
  scheduled_time: string | null;
  location: string;
  meeting_link: string;
  interviewer: string;
  notes: string;
  status: "scheduled" | "completed" | "cancelled";
}

interface PaginatedInterviews {
  count: number;
  next: string | null;
  previous: string | null;
  results: Interview[];
}

// Get all interviews belonging to the logged-in user.
export const getInterviews = async (): Promise<Interview[]> => {
  const response = await api.get<Interview[] | PaginatedInterviews>(
    "/interviews/",
  );

  const data = response.data;

  return Array.isArray(data) ? data : data.results;
};

// Create a new interview.
export const createInterview = async (
  interviewData: InterviewData,
): Promise<Interview> => {
  const response = await api.post<Interview>("/interviews/", interviewData);

  return response.data;
};

// Update an existing interview.
export const updateInterview = async (
  id: number,
  interviewData: Partial<InterviewData>,
): Promise<Interview> => {
  const response = await api.patch<Interview>(
    `/interviews/${id}/`,
    interviewData,
  );

  return response.data;
};

// Delete an interview.
export const deleteInterview = async (id: number): Promise<void> => {
  await api.delete(`/interviews/${id}/`);
};
