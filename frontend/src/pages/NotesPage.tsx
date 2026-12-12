import { useMemo, useState, type FormEvent } from "react";
import {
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

const sampleApplications = [
  {
    id: 1,
    jobTitle: "Frontend Developer",
    companyName: "Tech Solutions Inc.",
  },
  {
    id: 2,
    jobTitle: "Junior Python Developer",
    companyName: "Innovate Systems",
  },
  {
    id: 3,
    jobTitle: "IT Support Specialist",
    companyName: "Digital Services Co.",
  },
];

const initialNotes: Note[] = [
  {
    id: 1,
    title: "Technical Interview Preparation",
    content:
      "Review React hooks, component lifecycle, JavaScript fundamentals, and common frontend interview questions.\n\nPrepare to explain my previous projects and the decisions behind their implementation.\n\nThings to review:\n• React useState and useEffect\n• JavaScript promises and async/await\n• REST API integration\n• Responsive web design\n• Git and GitHub workflow",
    applicationId: 1,
    applicationTitle: "Frontend Developer",
    companyName: "Tech Solutions Inc.",
    category: "Interview Prep",
    pinned: true,
    updatedAt: "2026-12-11T09:30:00",
  },
  {
    id: 2,
    title: "Company Research",
    content:
      "Research the company's products, development team, technologies, and company culture.\n\nPrepare a few questions to ask during the interview. Check the company's official website and LinkedIn page for recent updates.",
    applicationId: 2,
    applicationTitle: "Junior Python Developer",
    companyName: "Innovate Systems",
    category: "Research",
    pinned: false,
    updatedAt: "2026-12-10T14:15:00",
  },
  {
    id: 3,
    title: "Application Follow-up",
    content:
      "Follow up with the recruiter regarding the application status if there are no updates.\n\nRemember to keep the message polite and professional.",
    applicationId: 3,
    applicationTitle: "IT Support Specialist",
    companyName: "Digital Services Co.",
    category: "Follow-up",
    pinned: false,
    updatedAt: "2026-12-08T11:00:00",
  },
];

const emptyForm: NoteForm = {
  title: "",
  content: "",
  applicationId: "",
  category: "General",
};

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

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [formData, setFormData] = useState<NoteForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [isDirty, setIsDirty] = useState(false);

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

  const handleSaveNote = (event: FormEvent<HTMLFormElement>) => {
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

    const selectedApplication = sampleApplications.find(
      (application) => application.id === Number(formData.applicationId),
    );

    if (!selectedApplication) {
      setFormError("Please select a valid job application.");
      return;
    }

    const now = new Date().toISOString();

    if (editingNote) {
      setNotes((currentNotes) =>
        currentNotes.map((note) =>
          note.id === editingNote.id
            ? {
                ...note,
                title: formData.title.trim(),
                content: formData.content.trim(),
                applicationId: selectedApplication.id,
                applicationTitle: selectedApplication.jobTitle,
                companyName: selectedApplication.companyName,
                category: formData.category,
                updatedAt: now,
              }
            : note,
        ),
      );
    } else {
      const newNote: Note = {
        id: Date.now(),
        title: formData.title.trim(),
        content: formData.content.trim(),
        applicationId: selectedApplication.id,
        applicationTitle: selectedApplication.jobTitle,
        companyName: selectedApplication.companyName,
        category: formData.category,
        pinned: false,
        updatedAt: now,
      };

      setNotes((currentNotes) => [newNote, ...currentNotes]);
    }

    setIsEditorOpen(false);
    setEditingNote(null);
    setFormData(emptyForm);
    setFormError("");
    setIsDirty(false);
  };

  const handleDeleteNote = (note: Note) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${note.title}"?`,
    );

    if (!confirmed) return;

    setNotes((currentNotes) =>
      currentNotes.filter((item) => item.id !== note.id),
    );

    setIsEditorOpen(false);
    setEditingNote(null);
    setFormData(emptyForm);
    setFormError("");
    setIsDirty(false);
  };

  const togglePin = (noteId: number) => {
    setNotes((currentNotes) =>
      currentNotes.map((note) =>
        note.id === noteId ? { ...note, pinned: !note.pinned } : note,
      ),
    );

    if (editingNote?.id === noteId) {
      setEditingNote((current) =>
        current ? { ...current, pinned: !current.pinned } : null,
      );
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

            {filteredNotes.length > 0 ? (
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
                          togglePin(note.id);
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
                    : "Create a note to keep track of your job search thoughts and reminders."}
                </p>

                {!searchQuery && activeFilter === "all" && (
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
                    onClick={() => togglePin(editingNote.id)}
                  >
                    <Pin size={17} />
                  </button>

                  <button
                    type="button"
                    className="notes-editor-icon-button delete"
                    title="Delete note"
                    aria-label="Delete note"
                    onClick={() => handleDeleteNote(editingNote)}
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
                  >
                    <option value="">Select an application</option>
                    {sampleApplications.map((application) => (
                      <option key={application.id} value={application.id}>
                        {application.jobTitle} — {application.companyName}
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
                />
              </div>

              {formError && (
                <p className="notes-form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="notes-paper-footer">
                <span>Every great opportunity starts with preparation.</span>

                <button type="submit" className="notes-save-button">
                  <Save size={16} />
                  {editingNote ? "Save Changes" : "Save Note"}
                </button>
              </div>
            </div>
          </form>

          <p className="notes-editor-hint">
            Your notes are currently stored locally in this page session.
          </p>
        </section>
      )}
    </div>
  );
}
