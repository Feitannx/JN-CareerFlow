import { getAllApplications, type JobApplication } from "./applicationService";

import { getAllInterviews, type Interview } from "./interviewService";

import { getAllNotes, type Note } from "./noteService";

export interface GlobalSearchData {
  applications: JobApplication[];
  interviews: Interview[];
  notes: Note[];
}

export interface GlobalSearchResult {
  id: number;
  type: "application" | "interview" | "note";
  title: string;
  subtitle: string;
  description: string;
  path: string;
  updatedAt: string;
}

export const getGlobalSearchData = async (): Promise<GlobalSearchData> => {
  const [applications, interviews, notes] = await Promise.all([
    getAllApplications(),
    getAllInterviews(),
    getAllNotes(),
  ]);

  return {
    applications,
    interviews,
    notes,
  };
};

export const searchGlobalData = (
  query: string,
  data: GlobalSearchData,
): GlobalSearchResult[] => {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return [];
  }

  const matches = (values: (string | number | null | undefined)[]): boolean => {
    return values.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(normalizedQuery),
    );
  };

  const applicationResults: GlobalSearchResult[] = data.applications
    .filter((application) =>
      matches([
        application.job_title,
        application.company_name,
        application.location,
        application.status,
        application.work_type,
        application.job_description,
      ]),
    )
    .map((application) => ({
      id: application.id,
      type: "application",
      title: application.job_title,
      subtitle: application.company_name,
      description: [application.location, application.status]
        .filter(Boolean)
        .join(" • "),
      path: "/applications",
      updatedAt: application.updated_at,
    }));

  const interviewResults: GlobalSearchResult[] = data.interviews
    .filter((interview) =>
      matches([
        interview.job_title,
        interview.company_name,
        interview.interviewer,
        interview.interview_type,
        interview.location,
        interview.status,
        interview.notes,
      ]),
    )
    .map((interview) => ({
      id: interview.id,
      type: "interview",
      title: interview.job_title,
      subtitle: interview.company_name,
      description: [
        interview.interview_type,
        interview.interviewer,
        interview.status,
      ]
        .filter(Boolean)
        .join(" • "),
      path: "/interviews",
      updatedAt: interview.updated_at,
    }));

  const noteResults: GlobalSearchResult[] = data.notes
    .filter((note) =>
      matches([
        note.title,
        note.content,
        note.company_name,
        note.job_title,
        note.category,
      ]),
    )
    .map((note) => ({
      id: note.id,
      type: "note",
      title: note.title,
      subtitle: note.company_name || note.job_title,
      description: note.content.replace(/\s+/g, " ").trim().slice(0, 120),
      path: "/notes",
      updatedAt: note.updated_at,
    }));

  return [...applicationResults, ...interviewResults, ...noteResults].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
};
