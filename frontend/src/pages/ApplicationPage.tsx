import { useEffect, useState, type FormEvent } from "react";
import { useToast } from "../contexts/ToastContext";
import {
  BriefcaseBusiness,
  Bookmark,
  Send,
  MessageSquare,
  Trophy,
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
} from "lucide-react";

import {
  getApplications,
  createApplication,
  type JobApplication,
  type ApplicationPayload,
} from "../services/applicationService";

import "../styles/ApplicationPage.css";

const createEmptyForm = (): ApplicationPayload => ({
  job_title: "",
  company_name: "",
  location: "",
  job_url: "",
  job_description: "",
  work_type: "not_specified",
  status: "wishlist",
  salary_min: null,
  salary_max: null,
  salary_currency: "PHP",
  date_applied: null,
});

function ApplicationPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [workType, setWorkType] = useState("");
  const [ordering, setOrdering] = useState("-created_at");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const applicationsPerPage = 5;

  // Add application modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ApplicationPayload>(createEmptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Fetch applications whenever filters change
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getApplications({
          search: search.trim(),
          status,
          work_type: workType,
          ordering,
        });

        setApplications(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        console.error("Failed to fetch applications:", err);
        setError("Unable to load your applications. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [search, status, workType, ordering]);

  // Summary statistics
  const totalApplications = applications.length;

  const wishlistCount = applications.filter(
    (application) => application.status === "wishlist",
  ).length;

  const appliedCount = applications.filter(
    (application) => application.status === "applied",
  ).length;

  const interviewCount = applications.filter(
    (application) => application.status === "interview",
  ).length;

  const offerCount = applications.filter(
    (application) => application.status === "offer",
  ).length;

  // Pagination calculations
  const totalPages = Math.ceil(applications.length / applicationsPerPage);

  const startIndex = (currentPage - 1) * applicationsPerPage;

  const currentApplications = applications.slice(
    startIndex,
    startIndex + applicationsPerPage,
  );

  // Display-friendly status labels
  const formatStatus = (value: string) => {
    return value
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  // Display-friendly work type labels
  const formatWorkType = (value: string) => {
    if (!value || value === "not_specified") {
      return "Not specified";
    }

    return formatStatus(value);
  };

  // Format application dates
  const formatDate = (date: string | null) => {
    if (!date) {
      return "—";
    }

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Update form fields
  const handleFormChange = (field: keyof ApplicationPayload, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Open modal
  const openModal = () => {
    setFormData(createEmptyForm());
    setFormError("");
    setIsModalOpen(true);
  };

  // Close modal
  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setFormError("");
    setFormData(createEmptyForm());
  };

  // Submit new application
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFormError("");

    const salaryMin = formData.salary_min ? Number(formData.salary_min) : null;

    const salaryMax = formData.salary_max ? Number(formData.salary_max) : null;

    if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
      setFormError("Minimum salary cannot be greater than maximum salary.");
      return;
    }

    const payload: ApplicationPayload = {
      ...formData,
      salary_min:
        formData.salary_min === null || formData.salary_min === ""
          ? null
          : String(formData.salary_min),
      salary_max:
        formData.salary_max === null || formData.salary_max === ""
          ? null
          : String(formData.salary_max),
      date_applied: formData.date_applied || null,
    };

    try {
      setIsSaving(true);

      // Save the application
      await createApplication(payload);

      // Show success notification immediately after saving
      showToast(
        "success",
        "Application added successfully!",
        "Your job application has been saved.",
      );

      // Close and reset the modal
      setIsModalOpen(false);
      setFormData(createEmptyForm());
      setFormError("");
      setCurrentPage(1);

      // Refresh the application list
      try {
        const data = await getApplications({
          search: search.trim(),
          status,
          work_type: workType,
          ordering,
        });

        setApplications(Array.isArray(data) ? data : data.results || []);
      } catch (refreshError) {
        console.error("Failed to refresh applications:", refreshError);

        showToast(
          "error",
          "List refresh failed",
          "Your application was saved, but the list could not be refreshed. Please reload the page.",
        );
      }
    } catch (err) {
      console.error("Failed to create application:", err);

      setFormError(
        "Unable to save your application. Please check your details and try again.",
      );

      showToast(
        "error",
        "Unable to save application",
        "Please check your details and try again.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="applications-page">
      {/* Summary Cards */}
      <div className="application-stats">
        <div className="application-stat-card">
          <div className="application-stat-icon">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <p>Total Applications</p>
            <h2>{totalApplications}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon wishlist">
            <Bookmark size={20} />
          </div>
          <div>
            <p>Wishlist</p>
            <h2>{wishlistCount}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon applied">
            <Send size={20} />
          </div>
          <div>
            <p>Applied</p>
            <h2>{appliedCount}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon interview">
            <MessageSquare size={20} />
          </div>
          <div>
            <p>Interviews</p>
            <h2>{interviewCount}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon offer">
            <Trophy size={20} />
          </div>
          <div>
            <p>Offers</p>
            <h2>{offerCount}</h2>
          </div>
        </div>
      </div>

      {/* Applications Content */}
      <div className="applications-content">
        <div className="applications-content-header">
          <div>
            <h2>All Applications</h2>
            <p>Manage and monitor your job applications.</p>
          </div>

          <div className="applications-header-actions">
            <button
              type="button"
              className="add-application-button"
              onClick={openModal}
            >
              <Plus size={18} />
              <span>Add Application</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="application-controls">
          <input
            type="text"
            className="application-search"
            placeholder="Search applications..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
          />

          <select
            className="application-filter"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="wishlist">Wishlist</option>
            <option value="applied">Applied</option>
            <option value="assessment">Assessment</option>
            <option value="interview">Interview</option>
            <option value="offer">Offer</option>
            <option value="rejected">Rejected</option>
            <option value="withdrawn">Withdrawn</option>
          </select>

          <select
            className="application-filter"
            value={workType}
            onChange={(event) => {
              setWorkType(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">All Work Types</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">Onsite</option>
            <option value="not_specified">Not specified</option>
          </select>

          <select
            className="application-filter"
            value={ordering}
            onChange={(event) => {
              setOrdering(event.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="-created_at">Newest First</option>
            <option value="created_at">Oldest First</option>
            <option value="job_title">Job Title (A-Z)</option>
            <option value="-job_title">Job Title (Z-A)</option>
            <option value="company_name">Company (A-Z)</option>
            <option value="-company_name">Company (Z-A)</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="application-message">
            <p>Loading applications...</p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="application-message error">
            <p>{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && applications.length === 0 && (
          <div className="application-message">
            <BriefcaseBusiness size={36} />
            <h3>No applications found</h3>
            <p>Your job applications will appear here once you add them.</p>
          </div>
        )}

        {/* Applications Table */}
        {!loading && !error && applications.length > 0 && (
          <>
            <div className="applications-table-wrapper">
              <table className="applications-table">
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Company</th>
                    <th>Location</th>
                    <th>Work Type</th>
                    <th>Date Applied</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {currentApplications.map((application) => (
                    <tr key={application.id}>
                      <td className="application-job-title">
                        {application.job_title}
                      </td>
                      <td>{application.company_name}</td>
                      <td>{application.location || "—"}</td>
                      <td>{formatWorkType(application.work_type)}</td>
                      <td>{formatDate(application.date_applied)}</td>
                      <td>
                        <span
                          className={`application-status ${application.status}`}
                        >
                          {formatStatus(application.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="application-pagination">
              <p className="pagination-info">
                Showing {startIndex + 1}–
                {Math.min(
                  startIndex + applicationsPerPage,
                  applications.length,
                )}{" "}
                of {applications.length} applications
              </p>

              <div className="pagination-controls">
                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((previous) => previous - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={16} />
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={`pagination-button ${
                      currentPage === page ? "active" : ""
                    }`}
                    onClick={() => setCurrentPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  className="pagination-button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((previous) => previous + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add Application Modal */}
      {isModalOpen && (
        <div className="application-modal-overlay">
          <div
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
          >
            <div className="application-modal-header">
              <div>
                <h2 id="application-modal-title">Add Application</h2>
                <p>Enter the details of the job you're applying for.</p>
              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={closeModal}
                disabled={isSaving}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form className="application-form" onSubmit={handleSubmit}>
              <div className="application-form-grid">
                <div className="application-form-field">
                  <label htmlFor="job_title">Job Title *</label>
                  <input
                    id="job_title"
                    type="text"
                    value={formData.job_title}
                    onChange={(event) =>
                      handleFormChange("job_title", event.target.value)
                    }
                    placeholder="e.g. Frontend Developer"
                    required
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="company_name">Company Name *</label>
                  <input
                    id="company_name"
                    type="text"
                    value={formData.company_name}
                    onChange={(event) =>
                      handleFormChange("company_name", event.target.value)
                    }
                    placeholder="e.g. Company Inc."
                    required
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="location">Location</label>
                  <input
                    id="location"
                    type="text"
                    value={formData.location}
                    onChange={(event) =>
                      handleFormChange("location", event.target.value)
                    }
                    placeholder="e.g. Makati City or Remote"
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="job_url">Job Posting URL</label>
                  <input
                    id="job_url"
                    type="url"
                    value={formData.job_url}
                    onChange={(event) =>
                      handleFormChange("job_url", event.target.value)
                    }
                    placeholder="https://example.com/job"
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="work_type">Work Type</label>
                  <select
                    id="work_type"
                    value={formData.work_type}
                    onChange={(event) =>
                      handleFormChange("work_type", event.target.value)
                    }
                  >
                    <option value="not_specified">Not specified</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>

                <div className="application-form-field">
                  <label htmlFor="status">Application Status</label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(event) =>
                      handleFormChange("status", event.target.value)
                    }
                  >
                    <option value="wishlist">Wishlist</option>
                    <option value="applied">Applied</option>
                    <option value="assessment">Assessment</option>
                    <option value="interview">Interview</option>
                    <option value="offer">Offer</option>
                    <option value="rejected">Rejected</option>
                    <option value="withdrawn">Withdrawn</option>
                  </select>
                </div>

                <div className="application-form-field">
                  <label htmlFor="salary_min">Minimum Salary</label>
                  <input
                    id="salary_min"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.salary_min ?? ""}
                    onChange={(event) =>
                      handleFormChange("salary_min", event.target.value)
                    }
                    placeholder="e.g. 25000"
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="salary_max">Maximum Salary</label>
                  <input
                    id="salary_max"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.salary_max ?? ""}
                    onChange={(event) =>
                      handleFormChange("salary_max", event.target.value)
                    }
                    placeholder="e.g. 35000"
                  />
                </div>

                <div className="application-form-field">
                  <label htmlFor="salary_currency">Currency</label>
                  <select
                    id="salary_currency"
                    value={formData.salary_currency}
                    onChange={(event) =>
                      handleFormChange("salary_currency", event.target.value)
                    }
                  >
                    <option value="PHP">PHP (₱)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div className="application-form-field">
                  <label htmlFor="date_applied">Date Applied</label>
                  <input
                    id="date_applied"
                    type="date"
                    value={formData.date_applied ?? ""}
                    onChange={(event) =>
                      handleFormChange("date_applied", event.target.value)
                    }
                  />
                </div>

                <div className="application-form-field full-width">
                  <label htmlFor="job_description">
                    Job Description / Notes
                  </label>
                  <textarea
                    id="job_description"
                    rows={4}
                    value={formData.job_description}
                    onChange={(event) =>
                      handleFormChange("job_description", event.target.value)
                    }
                    placeholder="Add job responsibilities, requirements, or notes..."
                  />
                </div>
              </div>

              {formError && (
                <div className="application-form-error">{formError}</div>
              )}

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-cancel-button"
                  onClick={closeModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="application-save-button"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ApplicationPage;
