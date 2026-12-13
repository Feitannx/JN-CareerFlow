import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  FileText,
  Pin,
  Plus,
  Save,
  Search,
  StickyNote,
  Trash2,
  X,
} from "lucide-react";

import { useToast } from "../contexts/ToastContext";
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
  type Note as ApiNote,
} from "../services/noteService";
import {
  getAllApplications,
  type JobApplication,
} from "../services/applicationService";

import "../styles/NotesPage.css";

type Note = {
  id: number;
  title: string;
  content: string;
  applicationId: number;
  applicationTitle: string;
  companyName: string;
  category: string;
  pinned: boolean;
  updatedAt: string;
};

type NoteForm = {
  title: string;
  content: string;
  applicationId: string;
  category: string;
};

type FilterType = "all" | "recent" | "pinned";

const emptyForm: NoteForm = {
  title: "",
  content: "",
  applicationId: "",
  category: "General",
};

function mapApiNote(note: ApiNote): Note {
  return {
    id: note.id,
    title: note.title,
    content: note.content,
    applicationId: note.job_application,
    applicationTitle: note.job_title,
    companyName: note.company_name,
    category: note.category,
    pinned: note.pinned,
    updatedAt: note.updated_at,
  };
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isRecent(dateString: string) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);

  return new Date(dateString) >= cutoff;
}

function getCategoryClass(category: string) {
  return category.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function getErrorMessage(error: unknown): string {
  const responseData = (
    error as {
      response?: {
        data?: Record<string, unknown>;
      };
    }
  )?.response?.data;

  if (responseData) {
    if (typeof responseData.detail === "string") {
      return responseData.detail;
    }

    const messages = Object.values(responseData)
      .flatMap((value) => {
        if (Array.isArray(value)) {
          return value.map(String);
        }

        if (typeof value === "string") {
          return [value];
        }

        return [];
      })
      .filter(Boolean);

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return "Something went wrong. Please try again.";
}

export default function NotesPage() {
  const { showToast } = useToast();

  const [notes, setNotes] = useState<Note[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [formData, setFormData] = useState<NoteForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<Note | null>(null);

  // Load notes and real job applications from the backend.
  useEffect(() => {
    let isMounted = true;

    const loadPageData = async () => {
      setIsLoading(true);

      try {
        const [notesData, applicationsData] = await Promise.all([
          getNotes(),
          getAllApplications(),
        ]);

        if (!isMounted) return;

        setNotes(notesData.map(mapApiNote));
        setApplications(applicationsData);
      } catch (error) {
        if (!isMounted) return;

        showToast("error", "Unable to load notes", getErrorMessage(error));
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadPageData();

    return () => {
      isMounted = false;
    };
  }, [showToast]);

  const recentNotesCount = notes.filter((note) =>
    isRecent(note.updatedAt),
  ).length;

  const pinnedCount = notes.filter((note) => note.pinned).length;

  const applicationsWithNotes = new Set(notes.map((note) => note.applicationId))
    .size;

  const filteredNotes = useMemo(() => {
    let result = [...notes];

    if (activeFilter === "recent") {
      result = result.filter((note) => isRecent(note.updatedAt));
    }

    if (activeFilter === "pinned") {
      result = result.filter((note) => note.pinned);
    }

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((note) =>
        [
          note.title,
          note.content,
          note.companyName,
          note.applicationTitle,
          note.category,
        ].some((value) => value.toLowerCase().includes(query)),
      );
    }

    return result.sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }, [notes, activeFilter, searchQuery]);

  const openNewNote = () => {
    setEditingNote(null);
    setFormData(emptyForm);
    setFormError("");
    setIsDirty(false);
    setIsEditorOpen(true);
  };

  const openExistingNote = (note: Note) => {
    setEditingNote(note);

    setFormData({
      title: note.title,
      content: note.content,
      applicationId: String(note.applicationId),
      category: note.category,
    });

    setFormError("");
    setIsDirty(false);
    setIsEditorOpen(true);
  };

  const closeEditor = () => {
    if (isSaving || isDeleting) return;

    if (isDirty) {
      const confirmed = window.confirm(
        "You have unsaved changes. Are you sure you want to leave this note?",
      );

      if (!confirmed) return;
    }

    setIsEditorOpen(false);
    setEditingNote(null);
    setFormData(emptyForm);
    setFormError("");
    setIsDirty(false);
  };

  const updateFormField = <K extends keyof NoteForm>(
    field: K,
    value: NoteForm[K],
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));

    setIsDirty(true);
    setFormError("");
  };

  // Create a new note or update an existing note through the API.
  const handleSaveNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      setFormError("Please enter a title for your note.");
      return;
    }

    if (!formData.content.trim()) {
      setFormError("Please write something in your note.");
      return;
    }

    if (!formData.applicationId) {
      setFormError("Please select a related job application.");
      return;
    }

    const selectedApplication = applications.find(
      (application) => application.id === Number(formData.applicationId),
    );

    if (!selectedApplication) {
      setFormError("Please select a valid job application.");
      return;
    }

    setIsSaving(true);
    setFormError("");

    try {
      const payload = {
        job_application: selectedApplication.id,
        title: formData.title.trim(),
        content: formData.content.trim(),
        category: formData.category,
        pinned: editingNote?.pinned ?? false,
      };

      if (editingNote) {
        const updatedNote = await updateNote(editingNote.id, payload);

        const mappedNote = mapApiNote(updatedNote);

        setNotes((currentNotes) =>
          currentNotes.map((note) =>
            note.id === mappedNote.id ? mappedNote : note,
          ),
        );

        showToast(
          "success",
          "Note updated",
          "Your changes have been saved successfully.",
        );
      } else {
        const createdNote = await createNote(payload);

        setNotes((currentNotes) => [mapApiNote(createdNote), ...currentNotes]);

        showToast(
          "success",
          "Note created",
          "Your new note has been saved successfully.",
        );
      }

      setIsEditorOpen(false);
      setEditingNote(null);
      setFormData(emptyForm);
      setFormError("");
      setIsDirty(false);
    } catch (error) {
      const message = getErrorMessage(error);

      setFormError(message);

      showToast("error", "Unable to save note", message);
    } finally {
      setIsSaving(false);
    }
  };

  // Open the custom delete confirmation dialog.
  const handleDeleteNote = (note: Note) => {
    setNoteToDelete(note);
  };

  // Delete only after the user confirms in the custom dialog.
  const confirmDeleteNote = async () => {
    if (!noteToDelete || isDeleting) return;

    const noteId = noteToDelete.id;
    setIsDeleting(true);

    try {
      await deleteNote(noteId);

      setNotes((currentNotes) =>
        currentNotes.filter((item) => item.id !== noteId),
      );

      setIsEditorOpen(false);
      setEditingNote(null);
      setFormData(emptyForm);
      setFormError("");
      setIsDirty(false);
      setNoteToDelete(null);

      showToast(
        "success",
        "Note deleted",
        "The note has been permanently deleted.",
      );
    } catch (error) {
      showToast("error", "Unable to delete note", getErrorMessage(error));
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDeleteNote = () => {
    if (isDeleting) return;
    setNoteToDelete(null);
  };

  // Update the pinned state in the backend.
  const togglePin = async (noteId: number) => {
    const targetNote = notes.find((note) => note.id === noteId);

    if (!targetNote) return;

    const newPinnedValue = !targetNote.pinned;

    try {
      const updatedNote = await updateNote(noteId, {
        pinned: newPinnedValue,
      });

      const mappedNote = mapApiNote(updatedNote);

      setNotes((currentNotes) =>
        currentNotes.map((note) => (note.id === noteId ? mappedNote : note)),
      );

      if (editingNote?.id === noteId) {
        setEditingNote(mappedNote);
      }

      showToast(
        "success",
        newPinnedValue ? "Note pinned" : "Note unpinned",
        newPinnedValue
          ? "This note is now in your pinned notes."
          : "This note has been removed from your pinned notes.",
      );
    } catch (error) {
      showToast("error", "Unable to update note", getErrorMessage(error));
    }
  };

  return (
    <div className="notes-page">
      {!isEditorOpen ? (
        <>
          <header className="notes-page-header">
            <div className="notes-heading-copy">
              <span className="notes-eyebrow">STAY ORGANIZED</span>
              <h1>My Notes</h1>
              <p>
                Keep your job search thoughts, reminders, and interview
                preparation organized.
              </p>
            </div>

            <button
              type="button"
              className="notes-primary-button"
              onClick={openNewNote}
              disabled={isLoading || applications.length === 0}
              title={
                applications.length === 0 && !isLoading
                  ? "Add a job application before creating a note."
                  : "Create a new note"
              }
            >
              <Plus size={18} />
              <span>New Note</span>
            </button>
          </header>

          <section className="notes-summary-grid">
            <div className="notes-summary-card">
              <div className="notes-summary-icon notes-icon-purple">
                <StickyNote size={21} />
              </div>
              <div>
                <span>Total Notes</span>
                <strong>{notes.length}</strong>
                <small>All your saved notes</small>
              </div>
            </div>

            <div className="notes-summary-card">
              <div className="notes-summary-icon notes-icon-peach">
                <BriefcaseBusiness size={21} />
              </div>
              <div>
                <span>Applications</span>
                <strong>{applicationsWithNotes}</strong>
                <small>With linked notes</small>
              </div>
            </div>

            <div className="notes-summary-card">
              <div className="notes-summary-icon notes-icon-mint">
                <Clock3 size={21} />
              </div>
              <div>
                <span>Recent Notes</span>
                <strong>{recentNotesCount}</strong>
                <small>Updated in the last 7 days</small>
              </div>
            </div>

            <div className="notes-summary-card">
              <div className="notes-summary-icon notes-icon-lavender">
                <Bookmark size={21} />
              </div>
              <div>
                <span>Pinned Notes</span>
                <strong>{pinnedCount}</strong>
                <small>Your important notes</small>
              </div>
            </div>
          </section>

          <section className="notes-content-section">
            <div className="notes-toolbar">
              <div className="notes-filter-tabs">
                <button
                  type="button"
                  className={activeFilter === "all" ? "active" : ""}
                  onClick={() => setActiveFilter("all")}
                >
                  All Notes
                  <span>{notes.length}</span>
                </button>

                <button
                  type="button"
                  className={activeFilter === "recent" ? "active" : ""}
                  onClick={() => setActiveFilter("recent")}
                >
                  Recent
                </button>

                <button
                  type="button"
                  className={activeFilter === "pinned" ? "active" : ""}
                  onClick={() => setActiveFilter("pinned")}
                >
                  <Pin size={14} />
                  Pinned
                  <span>{pinnedCount}</span>
                </button>
              </div>

              <label className="notes-search">
                <Search size={18} />
                <input
                  type="search"
                  placeholder="Search notes..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />

                {searchQuery && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                  >
                    <X size={16} />
                  </button>
                )}
              </label>
            </div>

            <div className="notes-results-heading">
              <div>
                <h2>
                  {activeFilter === "all"
                    ? "All Notes"
                    : activeFilter === "recent"
                      ? "Recent Notes"
                      : "Pinned Notes"}
                </h2>
                <p>
                  {filteredNotes.length}{" "}
                  {filteredNotes.length === 1 ? "note" : "notes"} found
                </p>
              </div>
            </div>

            {isLoading ? (
              <div className="notes-empty-state">
                <div className="notes-empty-icon">
                  <StickyNote size={30} />
                </div>
                <h3>Loading your notes...</h3>
                <p>Please wait while we retrieve your saved notes.</p>
              </div>
            ) : filteredNotes.length > 0 ? (
              <div className="notes-grid">
                {filteredNotes.map((note) => (
                  <article
                    className="note-card"
                    key={note.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open note: ${note.title}`}
                    onClick={() => openExistingNote(note)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openExistingNote(note);
                      }
                    }}
                  >
                    <div className="note-card-top">
                      <span
                        className={`note-category note-category-${getCategoryClass(
                          note.category,
                        )}`}
                      >
                        {note.category}
                      </span>

                      <button
                        type="button"
                        className={`note-pin-button ${
                          note.pinned ? "is-pinned" : ""
                        }`}
                        aria-label={note.pinned ? "Unpin note" : "Pin note"}
                        title={note.pinned ? "Unpin note" : "Pin note"}
                        onClick={(event) => {
                          event.stopPropagation();
                          void togglePin(note.id);
                        }}
                      >
                        <Pin size={17} />
                      </button>
                    </div>

                    <h3>{note.title}</h3>

                    <div className="note-linked-application">
                      <BriefcaseBusiness size={15} />
                      <span>
                        {note.applicationTitle} · {note.companyName}
                      </span>
                    </div>

                    <p className="note-content">{note.content}</p>

                    <div className="note-card-footer">
                      <span className="note-date">
                        <Clock3 size={14} />
                        {formatDate(note.updatedAt)}
                      </span>

                      <span className="note-open-label">
                        Open note <span aria-hidden="true">→</span>
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="notes-empty-state">
                <div className="notes-empty-icon">
                  <FileText size={30} />
                </div>

                <h3>
                  {searchQuery
                    ? "No matching notes found"
                    : activeFilter === "pinned"
                      ? "No pinned notes yet"
                      : activeFilter === "recent"
                        ? "No recent notes"
                        : "No notes yet"}
                </h3>

                <p>
                  {searchQuery
                    ? "Try another search term."
                    : applications.length === 0
                      ? "Add a job application first. You can then create notes linked to that application."
                      : "Create a note to keep track of your job search thoughts and reminders."}
                </p>

                {!searchQuery &&
                  activeFilter === "all" &&
                  applications.length > 0 && (
                    <button
                      type="button"
                      className="notes-primary-button"
                      onClick={openNewNote}
                    >
                      <Plus size={17} />
                      Create Your First Note
                    </button>
                  )}
              </div>
            )}
          </section>
        </>
      ) : (
        <section className="notes-editor-view">
          <div className="notes-editor-toolbar">
            <button
              type="button"
              className="notes-back-button"
              onClick={closeEditor}
              disabled={isSaving || isDeleting}
            >
              <ArrowLeft size={17} />
              <span>Back to Notes</span>
            </button>

            <div className="notes-editor-toolbar-actions">
              {editingNote && (
                <>
                  <button
                    type="button"
                    className={`notes-editor-icon-button ${
                      editingNote.pinned ? "is-pinned" : ""
                    }`}
                    title={editingNote.pinned ? "Unpin note" : "Pin note"}
                    aria-label={editingNote.pinned ? "Unpin note" : "Pin note"}
                    onClick={() => void togglePin(editingNote.id)}
                    disabled={isSaving || isDeleting}
                  >
                    <Pin size={17} />
                  </button>

                  <button
                    type="button"
                    className="notes-editor-icon-button delete"
                    title="Delete note"
                    aria-label="Delete note"
                    onClick={() => void handleDeleteNote(editingNote)}
                    disabled={isSaving || isDeleting}
                  >
                    <Trash2 size={17} />
                  </button>
                </>
              )}

              <button
                type="button"
                className="notes-editor-close"
                aria-label="Close editor"
                onClick={closeEditor}
                disabled={isSaving || isDeleting}
              >
                <X size={19} />
              </button>
            </div>
          </div>

          <form className="notes-paper" onSubmit={handleSaveNote}>
            <div className="notes-paper-holes" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>

            <div className="notes-paper-content">
              <div className="notes-paper-heading">
                <div>
                  <span className="notes-paper-kicker">
                    JN CAREERFLOW · PERSONAL NOTES
                  </span>
                  <h2>{editingNote ? "Your Note" : "A New Note"}</h2>
                </div>

                <div className="notes-paper-date">
                  <CalendarDays size={14} />
                  <span>
                    {editingNote
                      ? formatDate(editingNote.updatedAt)
                      : formatDate(new Date().toISOString())}
                  </span>
                </div>
              </div>

              <div className="notes-paper-field notes-paper-title-field">
                <label htmlFor="paper-title">TITLE</label>
                <input
                  id="paper-title"
                  type="text"
                  placeholder="Give your note a title..."
                  value={formData.title}
                  onChange={(event) =>
                    updateFormField("title", event.target.value)
                  }
                  maxLength={150}
                  autoFocus
                  disabled={isSaving || isDeleting}
                />
              </div>

              <div className="notes-paper-meta">
                <div className="notes-paper-field">
                  <label htmlFor="paper-application">RELATED APPLICATION</label>
                  <select
                    id="paper-application"
                    value={formData.applicationId}
                    onChange={(event) =>
                      updateFormField("applicationId", event.target.value)
                    }
                    disabled={isSaving || isDeleting}
                  >
                    <option value="">Select an application</option>

                    {applications.map((application) => (
                      <option key={application.id} value={application.id}>
                        {application.job_title} — {application.company_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="notes-paper-field">
                  <label htmlFor="paper-category">CATEGORY</label>
                  <select
                    id="paper-category"
                    value={formData.category}
                    onChange={(event) =>
                      updateFormField("category", event.target.value)
                    }
                    disabled={isSaving || isDeleting}
                  >
                    <option value="General">General</option>
                    <option value="Interview Prep">Interview Prep</option>
                    <option value="Research">Research</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Reminder">Reminder</option>
                  </select>
                </div>
              </div>

              <div className="notes-paper-field notes-paper-writing">
                <label htmlFor="paper-content">YOUR NOTES</label>
                <textarea
                  id="paper-content"
                  placeholder="Start writing your thoughts, reminders, interview preparation, or anything important..."
                  value={formData.content}
                  onChange={(event) =>
                    updateFormField("content", event.target.value)
                  }
                  disabled={isSaving || isDeleting}
                />
              </div>

              {formError && (
                <p className="notes-form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="notes-paper-footer">
                <span>Every great opportunity starts with preparation.</span>

                <button
                  type="submit"
                  className="notes-save-button"
                  disabled={isSaving || isDeleting}
                >
                  <Save size={16} />
                  {isSaving
                    ? "Saving..."
                    : editingNote
                      ? "Save Changes"
                      : "Save Note"}
                </button>
              </div>
            </div>
          </form>

          <p className="notes-editor-hint">
            Your notes are securely saved to your JN CareerFlow account.
          </p>
        </section>
      )}

      {noteToDelete && (
        <div
          className="notes-delete-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              cancelDeleteNote();
            }
          }}
        >
          <section
            className="notes-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="notes-delete-title"
            aria-describedby="notes-delete-description"
          >
            <div className="notes-delete-modal-icon">
              <AlertTriangle size={25} />
            </div>

            <h2 id="notes-delete-title">Delete this note?</h2>

            <p id="notes-delete-description">
              Are you sure you want to permanently delete{" "}
              <strong>“{noteToDelete.title}”</strong>? This action cannot be
              undone.
            </p>

            <div className="notes-delete-modal-actions">
              <button
                type="button"
                className="notes-delete-cancel-button"
                onClick={cancelDeleteNote}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="notes-delete-confirm-button"
                onClick={() => void confirmDeleteNote()}
                disabled={isDeleting}
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Delete Note"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
