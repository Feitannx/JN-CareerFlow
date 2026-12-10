import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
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
  Pencil,
  Trash2,
  AlertTriangle,
} from "lucide-react";

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  type JobApplication,
  type ApplicationPayload,
} from "../services/applicationService";

import {
  createInterview,
  type InterviewData,
} from "../services/interviewService";

import "../styles/ApplicationPage.css";

// Initial application form values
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

// Initial interview form values
const createEmptyInterviewForm = (applicationId: number): InterviewData => ({
  job_application: applicationId,
  interview_type: "initial",
  scheduled_date: "",
  scheduled_time: null,
  location: "",
  meeting_link: "",
  interviewer: "",
  notes: "",
  status: "scheduled",
});

// Extract readable validation errors from the backend
const getApiErrorMessage = (error: unknown): string => {
  const axiosError = error as {
    response?: {
      data?: unknown;
    };
  };

  const data = axiosError.response?.data;

  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (typeof data === "object" && data !== null) {
    const errorData = data as Record<string, unknown>;

    if (typeof errorData.detail === "string") {
      return errorData.detail;
    }

    const messages = Object.entries(errorData).flatMap(([field, value]) => {
      const values = Array.isArray(value) ? value : [value];

      return values
        .filter((item): item is string => typeof item === "string")
        .map((message) =>
          field === "non_field_errors" ? message : `${field}: ${message}`,
        );
    });

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  return "Something went wrong. Please check your details.";
};

function ApplicationPage() {
  const { showToast } = useToast();

  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Search, filters, and sorting
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [workType, setWorkType] = useState("");
  const [ordering, setOrdering] = useState("-created_at");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const applicationsPerPage = 5;

  // Add and edit application modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<JobApplication | null>(null);

  const [formData, setFormData] = useState<ApplicationPayload>(createEmptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Interview scheduling modal
  const [isInterviewModalOpen, setIsInterviewModalOpen] = useState(false);
  const [isSchedulingInterview, setIsSchedulingInterview] = useState(false);
  const [interviewFormData, setInterviewFormData] =
    useState<InterviewData | null>(null);
  const [interviewFormError, setInterviewFormError] = useState("");

  // Delete application confirmation dialog
  const [deletingApplication, setDeletingApplication] =
    useState<JobApplication | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch applications whenever search, filters, or sorting changes
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setIsLoading(true);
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
        setError("Unable to load applications. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchApplications();
  }, [search, status, workType, ordering]);

  // Calculate application statistics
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
  const totalPages = Math.max(
    1,
    Math.ceil(totalApplications / applicationsPerPage),
  );

  const startIndex = (currentPage - 1) * applicationsPerPage;

  const currentApplications = applications.slice(
    startIndex,
    startIndex + applicationsPerPage,
  );

  const firstApplicationNumber = totalApplications === 0 ? 0 : startIndex + 1;

  const lastApplicationNumber = Math.min(
    startIndex + applicationsPerPage,
    totalApplications,
  );

  // Open Add Application modal
  const openModal = () => {
    setEditingApplication(null);
    setFormData(createEmptyForm());
    setFormError("");
    setIsModalOpen(true);
  };

  // Open Edit Application modal
  const openEditModal = (application: JobApplication) => {
    setEditingApplication(application);

    setFormData({
      job_title: application.job_title,
      company_name: application.company_name,
      location: application.location || "",
      job_url: application.job_url || "",
      job_description: application.job_description || "",
      work_type: application.work_type,
      status: application.status,
      salary_min: application.salary_min,
      salary_max: application.salary_max,
      salary_currency: application.salary_currency,
      date_applied: application.date_applied,
    });

    setFormError("");
    setIsModalOpen(true);
  };

  // Close Add / Edit modal
  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setEditingApplication(null);
    setFormError("");
    setFormData(createEmptyForm());
  };

  // Update application form fields
  const handleInputChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    // Selecting Interview opens the scheduling form instead.
    if (name === "status" && value === "interview") {
      if (!editingApplication) {
        return;
      }

      setInterviewFormData(createEmptyInterviewForm(editingApplication.id));

      setInterviewFormError("");
      setIsModalOpen(false);
      setIsInterviewModalOpen(true);

      return;
    }

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Update interview form fields
  const handleInterviewInputChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = event.target;

    setInterviewFormData((previousData) => {
      if (!previousData) return previousData;

      return {
        ...previousData,
        [name]: name === "scheduled_time" ? value || null : value,
      };
    });
  };

  // Close interview scheduling modal
  const closeInterviewModal = () => {
    if (isSchedulingInterview) return;

    setIsInterviewModalOpen(false);
    setInterviewFormData(null);
    setInterviewFormError("");

    // Return to the application editor without changing its status.
    setIsModalOpen(true);
  };

  // Submit new or updated application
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

      if (editingApplication) {
        await updateApplication(editingApplication.id, payload);

        showToast(
          "success",
          "Application updated successfully!",
          "Your changes have been saved.",
        );
      } else {
        await createApplication(payload);

        showToast(
          "success",
          "Application added successfully!",
          "Your job application has been saved.",
        );
      }

      setIsModalOpen(false);
      setEditingApplication(null);
      setFormData(createEmptyForm());
      setFormError("");
      setCurrentPage(1);

      // Refresh the application list after saving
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
          "Your changes were saved, but the list could not be refreshed. Please reload the page.",
        );
      }
    } catch (err) {
      console.error("Failed to save application:", err);

      const message = getApiErrorMessage(err);

      setFormError(message);

      showToast(
        "error",
        editingApplication
          ? "Unable to update application"
          : "Unable to save application",
        message,
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Schedule an interview for the selected application
  const handleScheduleInterview = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!editingApplication || !interviewFormData) return;

    setInterviewFormError("");

    const salaryMin = formData.salary_min ? Number(formData.salary_min) : null;

    const salaryMax = formData.salary_max ? Number(formData.salary_max) : null;

    if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
      setInterviewFormError(
        "Minimum salary cannot be greater than maximum salary.",
      );
      return;
    }

    try {
      setIsSchedulingInterview(true);

      // Save other application edits while preserving its previous status.
      const applicationPayload: ApplicationPayload = {
        ...formData,
        status: editingApplication.status,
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

      await updateApplication(editingApplication.id, applicationPayload);

      // The backend automatically changes the linked application
      // status to Interview after successful interview creation.
      await createInterview(interviewFormData);

      showToast(
        "success",
        "Interview scheduled successfully!",
        `${editingApplication.job_title} at ${editingApplication.company_name} is now marked as Interview.`,
      );

      setIsInterviewModalOpen(false);
      setIsModalOpen(false);
      setEditingApplication(null);
      setInterviewFormData(null);
      setFormData(createEmptyForm());
      setInterviewFormError("");
      setCurrentPage(1);

      // Refresh application list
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
          "The interview was scheduled, but the application list could not be refreshed.",
        );
      }
    } catch (err) {
      console.error("Failed to schedule interview:", err);

      const message = getApiErrorMessage(err);

      setInterviewFormError(message);

      showToast("error", "Unable to schedule interview", message);
    } finally {
      setIsSchedulingInterview(false);
    }
  };

  // Open Delete confirmation dialog
  const openDeleteDialog = (application: JobApplication) => {
    setDeletingApplication(application);
  };

  // Close Delete confirmation dialog
  const closeDeleteDialog = () => {
    if (isDeleting) return;
    setDeletingApplication(null);
  };

  // Delete selected application
  const handleDeleteApplication = async () => {
    if (!deletingApplication || isDeleting) return;

    const applicationToDelete = deletingApplication;

    try {
      setIsDeleting(true);

      await deleteApplication(applicationToDelete.id);

      // Close the dialog after the backend confirms deletion
      setDeletingApplication(null);

      showToast(
        "success",
        "Application deleted successfully!",
        `${applicationToDelete.job_title} at ${applicationToDelete.company_name} has been removed.`,
      );

      // Refresh the list after deletion
      try {
        const data = await getApplications({
          search: search.trim(),
          status,
          work_type: workType,
          ordering,
        });

        const refreshedApplications = Array.isArray(data)
          ? data
          : data.results || [];

        setApplications(refreshedApplications);

        // Move back if the current page no longer exists
        const updatedTotalPages = Math.max(
          1,
          Math.ceil(refreshedApplications.length / applicationsPerPage),
        );

        setCurrentPage((previousPage) =>
          Math.min(previousPage, updatedTotalPages),
        );
      } catch (refreshError) {
        console.error(
          "Application was deleted, but the list could not refresh:",
          refreshError,
        );

        // Keep the UI accurate even if refreshing fails
        const remainingApplications = applications.filter(
          (application) => application.id !== applicationToDelete.id,
        );

        setApplications(remainingApplications);

        const updatedTotalPages = Math.max(
          1,
          Math.ceil(remainingApplications.length / applicationsPerPage),
        );

        setCurrentPage((previousPage) =>
          Math.min(previousPage, updatedTotalPages),
        );

        showToast(
          "error",
          "List refresh failed",
          "The application was deleted, but the list could not be refreshed. Please reload the page.",
        );
      }
    } catch (err) {
      console.error("Failed to delete application:", err);

      showToast(
        "error",
        "Unable to delete application",
        getApiErrorMessage(err),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Change page
  const goToPage = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Reset pagination when search or filters change
  const handleSearchChange = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setCurrentPage(1);
  };

  const handleWorkTypeChange = (value: string) => {
    setWorkType(value);
    setCurrentPage(1);
  };

  const handleOrderingChange = (value: string) => {
    setOrdering(value);
    setCurrentPage(1);
  };

  return (
    <div className="applications-page">
      {/* Page Header */}
      <div className="applications-page-header">
        <div>
          <span className="applications-eyebrow">YOUR CAREER JOURNEY</span>
          <h1>My Applications</h1>
          <p>
            Keep track of your job applications and manage your career
            opportunities.
          </p>
        </div>

        <button
          type="button"
          className="add-application-button"
          onClick={openModal}
        >
          <Plus size={18} />
          <span>Add Application</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="application-summary-grid">
        <div className="application-summary-card">
          <div className="application-summary-icon total">
            <BriefcaseBusiness size={20} />
          </div>
          <div>
            <span>Total Applications</span>
            <h3>{totalApplications}</h3>
          </div>
        </div>

        <div className="application-summary-card">
          <div className="application-summary-icon wishlist">
            <Bookmark size={20} />
          </div>
          <div>
            <span>Wishlist</span>
            <h3>{wishlistCount}</h3>
          </div>
        </div>

        <div className="application-summary-card">
          <div className="application-summary-icon applied">
            <Send size={20} />
          </div>
          <div>
            <span>Applied</span>
            <h3>{appliedCount}</h3>
          </div>
        </div>

        <div className="application-summary-card">
          <div className="application-summary-icon interview">
            <MessageSquare size={20} />
          </div>
          <div>
            <span>Interviews</span>
            <h3>{interviewCount}</h3>
          </div>
        </div>

        <div className="application-summary-card">
          <div className="application-summary-icon offer">
            <Trophy size={20} />
          </div>
          <div>
            <span>Offers</span>
            <h3>{offerCount}</h3>
          </div>
        </div>
      </div>

      {/* Applications Content */}
      <div className="applications-content">
        <div className="applications-content-header">
          <div>
            <h2>All Applications</h2>
            <p>View and manage your job application records.</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="applications-toolbar">
          <div className="applications-search">
            <input
              type="text"
              placeholder="Search job title, company, or location..."
              value={search}
              onChange={(event) => handleSearchChange(event.target.value)}
            />
          </div>

          <div className="applications-filters">
            <select
              value={status}
              onChange={(event) => handleStatusChange(event.target.value)}
              aria-label="Filter by status"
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
              value={workType}
              onChange={(event) => handleWorkTypeChange(event.target.value)}
              aria-label="Filter by work type"
            >
              <option value="">All Work Types</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="not_specified">Not Specified</option>
            </select>

            <select
              value={ordering}
              onChange={(event) => handleOrderingChange(event.target.value)}
              aria-label="Sort applications"
            >
              <option value="-created_at">Newest First</option>
              <option value="created_at">Oldest First</option>
              <option value="job_title">Job Title (A-Z)</option>
              <option value="-job_title">Job Title (Z-A)</option>
              <option value="company_name">Company (A-Z)</option>
              <option value="-company_name">Company (Z-A)</option>
              <option value="-date_applied">Recently Applied</option>
              <option value="date_applied">Oldest Applied</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="applications-state">
            <div className="applications-loader" />
            <p>Loading applications...</p>
          </div>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <div className="applications-state applications-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => {
                setError("");
                setIsLoading(true);

                getApplications({
                  search: search.trim(),
                  status,
                  work_type: workType,
                  ordering,
                })
                  .then((data) => {
                    setApplications(
                      Array.isArray(data) ? data : data.results || [],
                    );
                  })
                  .catch((err) => {
                    console.error("Failed to fetch applications:", err);
                    setError("Unable to load applications. Please try again.");
                  })
                  .finally(() => setIsLoading(false));
              }}
            >
              Try Again
            </button>
          </div>
        )}

        {/* Applications Table */}
        {!isLoading && !error && (
          <>
            {applications.length === 0 ? (
              <div className="applications-empty-state">
                <div className="applications-empty-icon">
                  <BriefcaseBusiness size={28} />
                </div>

                <h3>No applications found</h3>

                <p>
                  {search || status || workType
                    ? "Try adjusting your search or filters."
                    : "Start organizing your job search by adding your first application."}
                </p>

                {!search && !status && !workType && (
                  <button
                    type="button"
                    className="add-application-button"
                    onClick={openModal}
                  >
                    <Plus size={17} />
                    Add Application
                  </button>
                )}
              </div>
            ) : (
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
                        <th>Actions</th>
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

                          <td>
                            <span className="application-work-type">
                              {application.work_type === "not_specified"
                                ? "Not specified"
                                : application.work_type === "onsite"
                                  ? "On-site"
                                  : application.work_type
                                      .charAt(0)
                                      .toUpperCase() +
                                    application.work_type.slice(1)}
                            </span>
                          </td>

                          <td>
                            {application.date_applied
                              ? new Date(
                                  `${application.date_applied}T00:00:00`,
                                ).toLocaleDateString("en-PH", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "—"}
                          </td>

                          <td>
                            <span
                              className={`application-status status-${application.status}`}
                            >
                              {application.status.charAt(0).toUpperCase() +
                                application.status.slice(1)}
                            </span>
                          </td>

                          <td>
                            <div className="application-row-actions">
                              <button
                                type="button"
                                className="application-edit-button"
                                onClick={() => openEditModal(application)}
                                aria-label={`Edit ${application.job_title}`}
                                title="Edit application"
                              >
                                <Pencil size={15} />
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                className="application-delete-button"
                                onClick={() => openDeleteDialog(application)}
                                aria-label={`Delete ${application.job_title}`}
                                title="Delete application"
                              >
                                <Trash2 size={15} />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="applications-pagination">
                  <span className="applications-pagination-info">
                    Showing {firstApplicationNumber}–{lastApplicationNumber} of{" "}
                    {totalApplications} applications
                  </span>

                  <div className="applications-pagination-controls">
                    <button
                      type="button"
                      className="pagination-arrow"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={17} />
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1,
                    ).map((page) => (
                      <button
                        type="button"
                        key={page}
                        className={`pagination-page ${
                          currentPage === page ? "active" : ""
                        }`}
                        onClick={() => goToPage(page)}
                        aria-label={`Go to page ${page}`}
                        aria-current={currentPage === page ? "page" : undefined}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      type="button"
                      className="pagination-arrow"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Application Modal */}
      {isModalOpen && (
        <div className="application-modal-overlay" onClick={closeModal}>
          <div
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="application-modal-header">
              <div>
                <h2 id="application-modal-title">
                  {editingApplication ? "Edit Application" : "Add Application"}
                </h2>

                <p>
                  {editingApplication
                    ? "Update the details of your job application."
                    : "Enter the details of the job you're applying for."}
                </p>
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
              {formError && (
                <div className="application-form-error">{formError}</div>
              )}

              <div className="application-form-grid">
                <div className="application-form-group">
                  <label htmlFor="job_title">
                    Job Title <span>*</span>
                  </label>
                  <input
                    id="job_title"
                    name="job_title"
                    type="text"
                    value={formData.job_title}
                    onChange={handleInputChange}
                    placeholder="e.g. Frontend Developer"
                    required
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="company_name">
                    Company Name <span>*</span>
                  </label>
                  <input
                    id="company_name"
                    name="company_name"
                    type="text"
                    value={formData.company_name}
                    onChange={handleInputChange}
                    placeholder="e.g. Acme Corporation"
                    required
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="location">Location</label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                    placeholder="e.g. Manila, Philippines"
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="job_url">Job URL</label>
                  <input
                    id="job_url"
                    name="job_url"
                    type="url"
                    value={formData.job_url}
                    onChange={handleInputChange}
                    placeholder="https://example.com/job"
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="work_type">Work Type</label>
                  <select
                    id="work_type"
                    name="work_type"
                    value={formData.work_type}
                    onChange={handleInputChange}
                  >
                    <option value="not_specified">Not Specified</option>
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="onsite">On-site</option>
                  </select>
                </div>

                <div className="application-form-group">
                  <label htmlFor="status">Application Status</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="wishlist">Wishlist</option>
                    <option value="applied">Applied</option>
                    <option value="assessment">Assessment</option>

                    {editingApplication && (
                      <option value="interview">
                        Interview (Schedule Required)
                      </option>
                    )}

                    <option value="offer">Offer</option>
                    <option value="rejected">Rejected</option>
                    <option value="withdrawn">Withdrawn</option>
                  </select>
                </div>

                <div className="application-form-group">
                  <label htmlFor="date_applied">Date Applied</label>
                  <input
                    id="date_applied"
                    name="date_applied"
                    type="date"
                    value={formData.date_applied || ""}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="salary_currency">Salary Currency</label>
                  <select
                    id="salary_currency"
                    name="salary_currency"
                    value={formData.salary_currency}
                    onChange={handleInputChange}
                  >
                    <option value="PHP">PHP (₱)</option>
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>

                <div className="application-form-group">
                  <label htmlFor="salary_min">Minimum Salary</label>
                  <input
                    id="salary_min"
                    name="salary_min"
                    type="number"
                    min="0"
                    value={formData.salary_min ?? ""}
                    onChange={handleInputChange}
                    placeholder="e.g. 25000"
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="salary_max">Maximum Salary</label>
                  <input
                    id="salary_max"
                    name="salary_max"
                    type="number"
                    min="0"
                    value={formData.salary_max ?? ""}
                    onChange={handleInputChange}
                    placeholder="e.g. 35000"
                  />
                </div>

                <div className="application-form-group full-width">
                  <label htmlFor="job_description">
                    Job Description / Notes
                  </label>
                  <textarea
                    id="job_description"
                    name="job_description"
                    value={formData.job_description}
                    onChange={handleInputChange}
                    placeholder="Add important details about this job..."
                    rows={4}
                  />
                </div>
              </div>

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
                  className="application-submit-button"
                  disabled={isSaving}
                >
                  {isSaving
                    ? editingApplication
                      ? "Updating..."
                      : "Saving..."
                    : editingApplication
                      ? "Update Application"
                      : "Save Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Interview Scheduling Modal */}
      {isInterviewModalOpen && interviewFormData && editingApplication && (
        <div
          className="application-modal-overlay"
          onClick={closeInterviewModal}
        >
          <div
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="interview-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="application-modal-header">
              <div>
                <h2 id="interview-modal-title">Schedule Interview</h2>

                <p>
                  Schedule an interview for{" "}
                  <strong>{editingApplication.job_title}</strong> at{" "}
                  <strong>{editingApplication.company_name}</strong>.
                </p>
              </div>

              <button
                type="button"
                className="application-modal-close"
                onClick={closeInterviewModal}
                disabled={isSchedulingInterview}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="application-form"
              onSubmit={handleScheduleInterview}
            >
              {interviewFormError && (
                <div className="application-form-error">
                  {interviewFormError}
                </div>
              )}

              <div className="application-form-grid">
                <div className="application-form-group">
                  <label htmlFor="interview_type">
                    Interview Type <span>*</span>
                  </label>

                  <select
                    id="interview_type"
                    name="interview_type"
                    value={interviewFormData.interview_type}
                    onChange={handleInterviewInputChange}
                    required
                  >
                    <option value="initial">Initial Interview</option>
                    <option value="hr">HR Interview</option>
                    <option value="technical">Technical Interview</option>
                    <option value="final">Final Interview</option>
                    <option value="behavioral">Behavioral Interview</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="application-form-group">
                  <label htmlFor="scheduled_date">
                    Interview Date <span>*</span>
                  </label>

                  <input
                    id="scheduled_date"
                    name="scheduled_date"
                    type="date"
                    value={interviewFormData.scheduled_date}
                    onChange={handleInterviewInputChange}
                    required
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="scheduled_time">Interview Time</label>

                  <input
                    id="scheduled_time"
                    name="scheduled_time"
                    type="time"
                    value={interviewFormData.scheduled_time || ""}
                    onChange={handleInterviewInputChange}
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="interviewer">Interviewer</label>

                  <input
                    id="interviewer"
                    name="interviewer"
                    type="text"
                    value={interviewFormData.interviewer}
                    onChange={handleInterviewInputChange}
                    placeholder="e.g. John Smith"
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="interview_location">Interview Location</label>

                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={interviewFormData.location}
                    onChange={handleInterviewInputChange}
                    placeholder="e.g. Company office, Manila"
                  />
                </div>

                <div className="application-form-group">
                  <label htmlFor="meeting_link">Meeting Link</label>

                  <input
                    id="meeting_link"
                    name="meeting_link"
                    type="url"
                    value={interviewFormData.meeting_link}
                    onChange={handleInterviewInputChange}
                    placeholder="https://meet.google.com/..."
                  />
                </div>

                <div className="application-form-group full-width">
                  <label htmlFor="interview_notes">Additional Notes</label>

                  <textarea
                    id="interview_notes"
                    name="notes"
                    rows={4}
                    value={interviewFormData.notes}
                    onChange={handleInterviewInputChange}
                    placeholder="Add interview instructions or reminders..."
                  />
                </div>
              </div>

              <div className="application-form-actions">
                <button
                  type="button"
                  className="application-cancel-button"
                  onClick={closeInterviewModal}
                  disabled={isSchedulingInterview}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="application-submit-button"
                  disabled={isSchedulingInterview}
                >
                  {isSchedulingInterview
                    ? "Scheduling..."
                    : "Schedule Interview"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Application Confirmation Dialog */}
      {deletingApplication && (
        <div
          className="application-modal-overlay application-delete-overlay"
          onClick={closeDeleteDialog}
        >
          <div
            className="application-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-description"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="application-delete-icon">
              <AlertTriangle size={25} />
            </div>

            <h2 id="delete-dialog-title">Delete Application?</h2>

            <p id="delete-dialog-description">
              Are you sure you want to delete{" "}
              <strong>{deletingApplication.job_title}</strong> at{" "}
              <strong>{deletingApplication.company_name}</strong>?
            </p>

            <p className="application-delete-warning">
              This action cannot be undone.
            </p>

            <div className="application-delete-actions">
              <button
                type="button"
                className="application-delete-cancel-button"
                onClick={closeDeleteDialog}
                disabled={isDeleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="application-delete-confirm-button"
                onClick={handleDeleteApplication}
                disabled={isDeleting}
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ApplicationPage;
