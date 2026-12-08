import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Video,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import { getInterviews, type Interview } from "../services/interviewService";

import "../styles/InterviewPage.css";

function InterviewPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const interviewsPerPage = 5;

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();

    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const data = await getInterviews();
        setInterviews(data);
      } catch (error) {
        console.error("Failed to fetch interviews:", error);
        setError("Unable to load interviews. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInterviews();
  }, []);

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

  // Filter interviews when a calendar date is selected.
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
        <div className="interviews-message interviews-error">{error}</div>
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

              {selectedDate && (
                <button
                  type="button"
                  className="interview-clear-button"
                  onClick={clearDateFilter}
                >
                  Clear filter
                </button>
              )}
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
                    </tr>
                  ))}

                  {filteredInterviews.length === 0 && (
                    <tr>
                      <td colSpan={5}>
                        <div className="interview-table-empty">
                          <CalendarDays size={28} />

                          <h3>No interviews found</h3>

                          <p>
                            {selectedDate
                              ? "There are no interviews scheduled for this date."
                              : "Your interviews will appear here once added."}
                          </p>

                          {selectedDate && (
                            <button type="button" onClick={clearDateFilter}>
                              View all interviews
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
    </div>
  );
}

export default InterviewPage;
