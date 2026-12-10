import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  getInterviews,
  createInterview,
  updateInterview,
  deleteInterview,
  type Interview,
  type InterviewData,
} from "../services/interviewService";

import {
  getApplications,
  type JobApplication,
  type PaginatedApplications,
} from "../services/applicationService";

import { useToast } from "../contexts/ToastContext";

import "../styles/InterviewPage.css";

type InterviewFormData = {
  job_application: number | "";
  interview_type: string;
  scheduled_date: string;
  scheduled_time: string;
  location: string;
  meeting_link: string;
  interviewer: string;
  notes: string;
  status: "scheduled" | "completed" | "cancelled";
};

// Normalize both regular and paginated API responses.
const normalizeApplications = (
  data: JobApplication[] | PaginatedApplications,
): JobApplication[] => {
  if (Array.isArray(data)) {
    return data;
  }

  return Array.isArray(data.results) ? data.results : [];
};

const createEmptyForm = (): InterviewFormData => ({
  job_application: "",
  interview_type: "initial",
  scheduled_date: "",
  scheduled_time: "",
  location: "",
  meeting_link: "",
  interviewer: "",
  notes: "",
  status: "scheduled",
});

function getApiErrorMessage(error: unknown): string {
  const axiosError = error as {
    response?: {
      data?: Record<string, unknown>;
    };
  };

  const data = axiosError.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  for (const value of Object.values(data)) {
    if (Array.isArray(value) && value.length > 0) {
      return String(value[0]);
    }

    if (typeof value === "string") {
      return value;
    }
  }

  return "Something went wrong. Please try again.";
}

function InterviewPage() {
  const { showToast } = useToast();

  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const interviewsPerPage = 5;

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  // Add / Edit modal states.
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState<Interview | null>(
    null,
  );

  const [formData, setFormData] =
    useState<InterviewFormData>(createEmptyForm());

  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete confirmation modal states.
  const [deletingInterviewId, setDeletingInterviewId] = useState<number | null>(
    null,
  );

  const [interviewToDelete, setInterviewToDelete] = useState<Interview | null>(
    null,
  );

  // Initial data fetch.
  useEffect(() => {
    let isActive = true;

    const loadInitialData = async () => {
      try {
        const [interviewData, applicationData] = await Promise.all([
          getInterviews(),
          getApplications(),
        ]);

        if (!isActive) return;

        setInterviews(interviewData);
        setApplications(normalizeApplications(applicationData));
      } catch (err) {
        console.error("Failed to fetch interview page data:", err);

        if (isActive) {
          setError("Unable to load interviews. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialData();

    return () => {
      isActive = false;
    };
  }, []);

  // Refresh interviews and applications after changes.
  const fetchPageData = async () => {
    try {
      setError("");

      const [interviewData, applicationData] = await Promise.all([
        getInterviews(),
        getApplications(),
      ]);

      setInterviews(interviewData);
      setApplications(normalizeApplications(applicationData));

      return true;
    } catch (err) {
      console.error("Failed to refresh interview page data:", err);
      setError("Unable to refresh interviews. Please try again.");

      return false;
    }
  };

  // Convert a date to YYYY-MM-DD using local date values.
  const getDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const formatDate = (date: string) => {
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (time: string | null) => {
    if (!time) return "Time not specified";

    const [hours, minutes] = time.split(":");
    const date = new Date();

    date.setHours(Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-PH", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatInterviewType = (type: string) => {
    return `${type.charAt(0).toUpperCase()}${type.slice(1)} Interview`;
  };

  // Calendar calculations.
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarCells = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  // Store interview dates for calendar markers.
  const interviewDates = useMemo(() => {
    return new Set(interviews.map((interview) => interview.scheduled_date));
  }, [interviews]);

  // Filter and sort interviews.
  const filteredInterviews = useMemo(() => {
    return interviews
      .filter((interview) =>
        selectedDate ? interview.scheduled_date === selectedDate : true,
      )
      .sort((a, b) => {
        const dateA = `${a.scheduled_date}T${a.scheduled_time || "00:00:00"}`;
        const dateB = `${b.scheduled_date}T${b.scheduled_time || "00:00:00"}`;

        return dateA.localeCompare(dateB);
      });
  }, [interviews, selectedDate]);

  // Summary calculations.
  const scheduledCount = interviews.filter(
    (interview) => interview.status === "scheduled",
  ).length;

  const completedCount = interviews.filter(
    (interview) => interview.status === "completed",
  ).length;

  // Pagination calculations.
  const totalPages = Math.ceil(filteredInterviews.length / interviewsPerPage);

  const startIndex = (currentPage - 1) * interviewsPerPage;

  const paginatedInterviews = filteredInterviews.slice(
    startIndex,
    startIndex + interviewsPerPage,
  );

  const startRecord = filteredInterviews.length === 0 ? 0 : startIndex + 1;

  const endRecord = Math.min(
    startIndex + interviewsPerPage,
    filteredInterviews.length,
  );

  // Calendar navigation.
  const changeMonth = (direction: number) => {
    setCurrentMonth(new Date(year, month + direction, 1));
  };

  const handleDateClick = (day: number) => {
    const dateKey = getDateKey(new Date(year, month, day));

    setSelectedDate((previous) => (previous === dateKey ? "" : dateKey));
    setCurrentPage(1);
  };

  const clearDateFilter = () => {
    setSelectedDate("");
    setCurrentPage(1);
  };

  const monthLabel = currentMonth.toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });

  // Open the Add Interview modal.
  const handleAddInterview = () => {
    setEditingInterview(null);
    setFormData(createEmptyForm());
    setFormError("");
    setIsModalOpen(true);
  };

  // Open the Edit Interview modal.
  const handleEditInterview = (interview: Interview) => {
    setEditingInterview(interview);

    setFormData({
      job_application: interview.job_application,
      interview_type: interview.interview_type,
      scheduled_date: interview.scheduled_date,
      scheduled_time: interview.scheduled_time
        ? interview.scheduled_time.slice(0, 5)
        : "",
      location: interview.location || "",
      meeting_link: interview.meeting_link || "",
      interviewer: interview.interviewer || "",
      notes: interview.notes || "",
      status: interview.status,
    });

    setFormError("");
    setIsModalOpen(true);
  };

  // Close the Add / Edit modal.
  const handleCloseModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setEditingInterview(null);
    setFormData(createEmptyForm());
    setFormError("");
  };

  // Handle form changes.
  const handleFormChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "job_application" ? Number(value) || "" : value,
    }));
  };

  // Create or update an interview.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!formData.job_application && !editingInterview) {
      setFormError("Please select a job application.");
      return;
    }

    if (!formData.scheduled_date) {
      setFormError("Please select an interview date.");
      return;
    }

    if (formData.meeting_link) {
      try {
        const meetingUrl = new URL(formData.meeting_link);

        if (!["http:", "https:"].includes(meetingUrl.protocol)) {
          setFormError("Please enter a valid meeting link.");
          return;
        }
      } catch {
        setFormError("Please enter a valid meeting link.");
        return;
      }
    }

    const interviewPayload: Partial<InterviewData> = {
      interview_type: formData.interview_type,
      scheduled_date: formData.scheduled_date,
      scheduled_time: formData.scheduled_time || null,
      location: formData.location.trim(),
      meeting_link: formData.meeting_link.trim(),
      interviewer: formData.interviewer.trim(),
      notes: formData.notes.trim(),
      status: formData.status,
    };

    setIsSaving(true);

    try {
      if (editingInterview) {
        await updateInterview(editingInterview.id, interviewPayload);

        showToast("success", "Interview updated successfully.");
      } else {
        const newInterviewData: InterviewData = {
          ...interviewPayload,
          job_application: Number(formData.job_application),
          interview_type: formData.interview_type,
          scheduled_date: formData.scheduled_date,
          scheduled_time: formData.scheduled_time || null,
          location: formData.location.trim(),
          meeting_link: formData.meeting_link.trim(),
          interviewer: formData.interviewer.trim(),
          notes: formData.notes.trim(),
          status: formData.status,
        };

        await createInterview(newInterviewData);

        showToast("success", "Interview scheduled successfully.");
      }

      setIsModalOpen(false);
      setEditingInterview(null);
      setFormData(createEmptyForm());
      setCurrentPage(1);

      await fetchPageData();
    } catch (err) {
      console.error("Failed to save interview:", err);
      setFormError(getApiErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  // Open the custom delete confirmation modal.
  const handleDeleteInterview = (interview: Interview) => {
    setInterviewToDelete(interview);
  };

  // Close the custom delete confirmation modal.
  const handleCloseDeleteModal = () => {
    if (deletingInterviewId !== null) return;

    setInterviewToDelete(null);
  };

  // Confirm and delete the selected interview.
  const handleConfirmDelete = async () => {
    if (!interviewToDelete || deletingInterviewId !== null) return;

    const interviewId = interviewToDelete.id;

    setDeletingInterviewId(interviewId);

    try {
      await deleteInterview(interviewId);

      setInterviewToDelete(null);
      setCurrentPage(1);

      showToast("success", "Interview deleted successfully.");

      await fetchPageData();
    } catch (err) {
      console.error("Failed to delete interview:", err);

      showToast("error", getApiErrorMessage(err));
    } finally {
      setDeletingInterviewId(null);
    }
  };

  return (
    <div className="interviews-page">
      {/* Summary Cards */}
      <div className="interview-summary">
        <div className="interview-summary-card">
          <div className="interview-summary-icon summary-total">
            <CalendarDays size={19} />
          </div>

          <div>
            <span>Total Interviews</span>
            <h3>{interviews.length}</h3>
          </div>
        </div>

        <div className="interview-summary-card">
          <div className="interview-summary-icon summary-scheduled">
            <Clock3 size={19} />
          </div>

          <div>
            <span>Scheduled</span>
            <h3>{scheduledCount}</h3>
          </div>
        </div>

        <div className="interview-summary-card">
          <div className="interview-summary-icon summary-completed">
            <Video size={19} />
          </div>

          <div>
            <span>Completed</span>
            <h3>{completedCount}</h3>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="interviews-message">Loading interviews...</div>
      ) : error ? (
        <div className="interviews-message interviews-error">
          {error}

          <button type="button" onClick={fetchPageData}>
            Try again
          </button>
        </div>
      ) : (
        <div className="interviews-content">
          {/* Calendar */}
          <section className="interview-calendar-panel">
            <div className="interview-section-header">
              <div>
                <h2>Interview Calendar</h2>
                <p>Select a date to view its interviews.</p>
              </div>
            </div>

            <div className="calendar-navigation">
              <h3>{monthLabel}</h3>

              <div className="calendar-navigation-actions">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  aria-label="Previous month"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  aria-label="Next month"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="calendar-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div className="calendar-weekday" key={day}>
                  {day}
                </div>
              ))}

              {calendarCells.map((day, index) => {
                if (day === null) {
                  return (
                    <div
                      className="calendar-day calendar-day-empty"
                      key={`empty-${index}`}
                    />
                  );
                }

                const dateKey = getDateKey(new Date(year, month, day));

                const hasInterview = interviewDates.has(dateKey);
                const isSelected = selectedDate === dateKey;
                const isToday = getDateKey(new Date()) === dateKey;

                return (
                  <button
                    type="button"
                    key={dateKey}
                    className={[
                      "calendar-day",
                      hasInterview ? "has-interview" : "",
                      isSelected ? "selected" : "",
                      isToday ? "is-today" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => handleDateClick(day)}
                    aria-label={`${dateKey}${hasInterview ? ", has interviews" : ""}`}
                    aria-pressed={isSelected}
                  >
                    <span>{day}</span>

                    {hasInterview && (
                      <span className="calendar-interview-dot" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="calendar-legend">
              <span>
                <i className="legend-dot legend-interview" />
                Has interview
              </span>

              <span>
                <i className="legend-dot legend-today" />
                Today
              </span>
            </div>

            {selectedDate && (
              <button
                type="button"
                className="calendar-clear-filter"
                onClick={clearDateFilter}
              >
                <X size={14} />
                Clear date filter
              </button>
            )}
          </section>

          {/* Interview Table */}
          <section className="interview-table-panel">
            <div className="interview-section-header interview-table-header">
              <div>
                <h2>Interview Schedule</h2>

                <p>
                  {selectedDate
                    ? `Interviews for ${formatDate(selectedDate)}`
                    : "All your scheduled and past interviews."}
                </p>
              </div>

              <div className="interview-header-actions">
                {selectedDate && (
                  <button
                    type="button"
                    className="interview-clear-button"
                    onClick={clearDateFilter}
                  >
                    Clear filter
                  </button>
                )}

                <button
                  type="button"
                  className="interview-add-button"
                  onClick={handleAddInterview}
                >
                  <Plus size={17} />
                  Add Interview
                </button>
              </div>
            </div>

            <div className="interview-table-wrapper">
              <table className="interview-table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Position</th>
                    <th>Interview Type</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedInterviews.map((interview) => (
                    <tr key={interview.id}>
                      <td>
                        <div className="table-date">
                          <strong>
                            {formatDate(interview.scheduled_date)}
                          </strong>

                          <span>{formatTime(interview.scheduled_time)}</span>
                        </div>
                      </td>

                      <td>
                        <div className="table-position">
                          <strong>{interview.job_title}</strong>
                          <span>{interview.company_name}</span>
                        </div>
                      </td>

                      <td>
                        <span className="table-interview-type">
                          {formatInterviewType(interview.interview_type)}
                        </span>
                      </td>

                      <td>
                        <div className="table-location">
                          {interview.meeting_link ? (
                            <a
                              href={interview.meeting_link}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Video size={14} />
                              Join meeting
                            </a>
                          ) : interview.location ? (
                            <span>
                              <MapPin size={14} />
                              {interview.location}
                            </span>
                          ) : (
                            <span className="table-muted">Not specified</span>
                          )}
                        </div>
                      </td>

                      <td>
                        <span
                          className={`interview-status interview-status-${interview.status}`}
                        >
                          {interview.status}
                        </span>
                      </td>

                      <td>
                        <div className="interview-row-actions">
                          <button
                            type="button"
                            className="interview-action-button edit"
                            onClick={() => handleEditInterview(interview)}
                            aria-label={`Edit interview for ${interview.job_title}`}
                            title="Edit interview"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="interview-action-button delete"
                            onClick={() => handleDeleteInterview(interview)}
                            disabled={deletingInterviewId === interview.id}
                            aria-label={`Delete interview for ${interview.job_title}`}
                            title="Delete interview"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredInterviews.length === 0 && (
                    <tr>
                      <td colSpan={6}>
                        <div className="interview-table-empty">
                          <CalendarDays size={28} />

                          <h3>No interviews found</h3>

                          <p>
                            {selectedDate
                              ? "There are no interviews scheduled for this date."
                              : "Your interviews will appear here once added."}
                          </p>

                          {selectedDate ? (
                            <button type="button" onClick={clearDateFilter}>
                              View all interviews
                            </button>
                          ) : (
                            <button type="button" onClick={handleAddInterview}>
                              <Plus size={15} />
                              Schedule your first interview
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredInterviews.length > 0 && (
              <div className="interview-pagination">
                <span className="interview-pagination-info">
                  Showing {startRecord}–{endRecord} of{" "}
                  {filteredInterviews.length} interviews
                </span>

                <div className="interview-pagination-controls">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((previous) => previous - 1)}
                  >
                    Previous
                  </button>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={currentPage === page ? "active" : ""}
                      aria-current={currentPage === page ? "page" : undefined}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((previous) => previous + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add / Edit Interview Modal */}
      {isModalOpen && (
        <div
          className="application-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseModal();
            }
          }}
        >
          <div
            className="application-modal interview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-modal-title"
          >
            <div className="application-modal-header">
              <div>
                <h2 id="interview-modal-title">
                  {editingInterview ? "Edit Interview" : "Schedule Interview"}
                </h2>

                <p>
                  {editingInterview
                    ? "Update the details of this interview."
                    : "Add an interview schedule for one of your applications."}
                </p>
              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={handleCloseModal}
                disabled={isSaving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form className="application-form" onSubmit={handleSubmit}>
              {formError && (
                <div className="interview-form-error">
                  <AlertTriangle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              <div className="application-form-grid">
                {/* Application */}
                <div className="application-form-group full-width">
                  <label htmlFor="interview_job_application">
                    Job Application *
                  </label>

                  <select
                    id="interview_job_application"
                    name="job_application"
                    value={formData.job_application}
                    onChange={handleFormChange}
                    disabled={Boolean(editingInterview) || isSaving}
                    required
                  >
                    <option value="">Select a job application</option>

                    {applications.map((application) => (
                      <option key={application.id} value={application.id}>
                        {application.job_title} — {application.company_name}
                      </option>
                    ))}
                  </select>

                  {editingInterview && (
                    <small>The linked job application cannot be changed.</small>
                  )}

                  {!editingInterview && applications.length === 0 && (
                    <small>
                      You need to add a job application before scheduling an
                      interview.
                    </small>
                  )}
                </div>

                {/* Interview Type */}
                <div className="application-form-group">
                  <label htmlFor="interview_type">Interview Type *</label>

                  <select
                    id="interview_type"
                    name="interview_type"
                    value={formData.interview_type}
                    onChange={handleFormChange}
                    disabled={isSaving}
                    required
                  >
                    <option value="initial">Initial</option>
                    <option value="hr">HR</option>
                    <option value="technical">Technical</option>
                    <option value="final">Final</option>
                    <option value="behavioral">Behavioral</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Interview Status */}
                <div className="application-form-group">
                  <label htmlFor="interview_status">Status *</label>

                  <select
                    id="interview_status"
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    disabled={isSaving}
                    required
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {/* Date */}
                <div className="application-form-group">
                  <label htmlFor="interview_date">Interview Date *</label>

                  <input
                    id="interview_date"
                    name="scheduled_date"
                    type="date"
                    value={formData.scheduled_date}
                    onChange={handleFormChange}
                    disabled={isSaving}
                    required
                  />
                </div>

                {/* Time */}
                <div className="application-form-group">
                  <label htmlFor="interview_time">Interview Time</label>

                  <input
                    id="interview_time"
                    name="scheduled_time"
                    type="time"
                    value={formData.scheduled_time}
                    onChange={handleFormChange}
                    disabled={isSaving}
                  />
                </div>

                {/* Location */}
                <div className="application-form-group">
                  <label htmlFor="interview_location">Location</label>

                  <input
                    id="interview_location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleFormChange}
                    placeholder="Office address or meeting location"
                    disabled={isSaving}
                  />
                </div>

                {/* Meeting Link */}
                <div className="application-form-group">
                  <label htmlFor="interview_meeting_link">Meeting Link</label>

                  <input
                    id="interview_meeting_link"
                    name="meeting_link"
                    type="url"
                    value={formData.meeting_link}
                    onChange={handleFormChange}
                    placeholder="https://meet.google.com/..."
                    disabled={isSaving}
                  />
                </div>

                {/* Interviewer */}
                <div className="application-form-group full-width">
                  <label htmlFor="interview_interviewer">Interviewer</label>

                  <input
                    id="interview_interviewer"
                    name="interviewer"
                    type="text"
                    value={formData.interviewer}
                    onChange={handleFormChange}
                    placeholder="Interviewer name"
                    disabled={isSaving}
                  />
                </div>

                {/* Notes */}
                <div className="application-form-group full-width">
                  <label htmlFor="interview_notes">Notes</label>

                  <textarea
                    id="interview_notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleFormChange}
                    placeholder="Add interview reminders, preparation notes, or other details..."
                    rows={4}
                    disabled={isSaving}
                  />
                </div>
              </div>

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-cancel-button"
                  onClick={handleCloseModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="application-submit-button"
                  disabled={
                    isSaving || (!editingInterview && applications.length === 0)
                  }
                >
                  {isSaving
                    ? "Saving..."
                    : editingInterview
                      ? "Save Changes"
                      : "Schedule Interview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Interview Confirmation Modal */}
      {interviewToDelete && (
        <div
          className="interview-delete-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseDeleteModal();
            }
          }}
        >
          <div
            className="interview-delete-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-interview-title"
            aria-describedby="delete-interview-description"
          >
            <div className="interview-delete-icon">
              <AlertTriangle size={25} />
            </div>

            <div className="interview-delete-content">
              <h2 id="delete-interview-title">Delete Interview?</h2>

              <p id="delete-interview-description">
                Are you sure you want to delete this interview schedule? This
                action cannot be undone.
              </p>
            </div>

            <div className="interview-delete-details">
              <div>
                <span>Position</span>
                <strong>{interviewToDelete.job_title}</strong>
              </div>

              <div>
                <span>Company</span>
                <strong>{interviewToDelete.company_name}</strong>
              </div>

              <div>
                <span>Interview Date</span>
                <strong>{formatDate(interviewToDelete.scheduled_date)}</strong>
              </div>

              <div>
                <span>Interview Type</span>
                <strong>
                  {formatInterviewType(interviewToDelete.interview_type)}
                </strong>
              </div>
            </div>

            <div className="interview-delete-actions">
              <button
                type="button"
                className="interview-delete-cancel"
                onClick={handleCloseDeleteModal}
                disabled={deletingInterviewId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="interview-delete-confirm"
                onClick={handleConfirmDelete}
                disabled={deletingInterviewId !== null}
              >
                <Trash2 size={15} />

                {deletingInterviewId !== null
                  ? "Deleting..."
                  : "Delete Interview"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default InterviewPage;
