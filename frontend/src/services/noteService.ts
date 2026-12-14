import api from "./api";

export interface Note {
  id: number;
  user: number;
  job_application: number;
  job_title: string;
  company_name: string;
  title: string;
  content: string;
  category: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface NotePayload {
  job_application: number;
  title: string;
  content: string;
  category: string;
  pinned?: boolean;
}

interface PaginatedNotes {
  count: number;
  next: string | null;
  previous: string | null;
  results: Note[];
}

// Fetch notes belonging to the logged-in user.
export const getNotes = async (): Promise<Note[]> => {
  const response = await api.get<Note[] | PaginatedNotes>("/notes/");

  const data = response.data;

  return Array.isArray(data) ? data : data.results;
};

// Fetch every note, including results from subsequent pages.
export const getAllNotes = async (): Promise<Note[]> => {
  const firstResponse = await api.get<Note[] | PaginatedNotes>("/notes/");

  if (Array.isArray(firstResponse.data)) {
    return firstResponse.data;
  }

  const notes = [...firstResponse.data.results];
  let nextPage = firstResponse.data.next;

  while (nextPage) {
    const response = await api.get<PaginatedNotes>(nextPage);

    notes.push(...response.data.results);
    nextPage = response.data.next;
  }

  return notes;
};

// Create a new note.
export const createNote = async (noteData: NotePayload): Promise<Note> => {
  const response = await api.post<Note>("/notes/", noteData);

  return response.data;
};

// Update an existing note.
export const updateNote = async (
  id: number,
  noteData: Partial<NotePayload>,
): Promise<Note> => {
  const response = await api.patch<Note>(`/notes/${id}/`, noteData);

  return response.data;
};

// Delete a note.
export const deleteNote = async (id: number): Promise<void> => {
  await api.delete(`/notes/${id}/`);
};
