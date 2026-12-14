import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  FileText,
  Pencil,
  Save,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { useToast } from "../contexts/ToastContext";
import {
  getUserProfile,
  updateUserProfile,
  type UserProfile,
  type UserProfileUpdate,
} from "../services/authService";

import "../styles/ProfilePage.css";

const createEmptyProfile = (): UserProfile => ({
  id: 0,
  email: "",
  first_name: "",
  last_name: "",
  phone_number: "",
  professional_title: "",
  location: "",
  linkedin_url: "",
  github_url: "",
  profile_summary: "",
});

function ProfilePage() {
  const { showToast } = useToast();

  const [profile, setProfile] = useState<UserProfile>(createEmptyProfile);
  const [formData, setFormData] = useState<UserProfileUpdate>({
    first_name: "",
    last_name: "",
    phone_number: "",
    professional_title: "",
    location: "",
    linkedin_url: "",
    github_url: "",
    profile_summary: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getUserProfile();

        if (!isMounted) return;

        setProfile(data);
        setFormData({
          first_name: data.first_name || "",
          last_name: data.last_name || "",
          phone_number: data.phone_number || "",
          professional_title: data.professional_title || "",
          location: data.location || "",
          linkedin_url: data.linkedin_url || "",
          github_url: data.github_url || "",
          profile_summary: data.profile_summary || "",
        });
      } catch (err) {
        console.error("Failed to load profile:", err);

        if (isMounted) {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const fullName =
    `${profile.first_name} ${profile.last_name}`.trim() || "Your Name";

  const initials =
    `${profile.first_name.charAt(0)}${profile.last_name.charAt(0)}`.toUpperCase() ||
    "U";

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEdit = () => {
    setFormData({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      phone_number: profile.phone_number || "",
      professional_title: profile.professional_title || "",
      location: profile.location || "",
      linkedin_url: profile.linkedin_url || "",
      github_url: profile.github_url || "",
      profile_summary: profile.profile_summary || "",
    });

    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData({
      first_name: profile.first_name || "",
      last_name: profile.last_name || "",
      phone_number: profile.phone_number || "",
      professional_title: profile.professional_title || "",
      location: profile.location || "",
      linkedin_url: profile.linkedin_url || "",
      github_url: profile.github_url || "",
      profile_summary: profile.profile_summary || "",
    });

    setIsEditing(false);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      setError("First name and last name are required.");
      return;
    }

    try {
      setIsSaving(true);
      setError("");

      const payload: UserProfileUpdate = {
        ...formData,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        phone_number: formData.phone_number.trim(),
        professional_title: formData.professional_title.trim(),
        location: formData.location.trim(),
        linkedin_url: formData.linkedin_url.trim(),
        github_url: formData.github_url.trim(),
        profile_summary: formData.profile_summary.trim(),
      };

      const updatedProfile = await updateUserProfile(payload);

      setProfile(updatedProfile);
      setFormData({
        first_name: updatedProfile.first_name || "",
        last_name: updatedProfile.last_name || "",
        phone_number: updatedProfile.phone_number || "",
        professional_title: updatedProfile.professional_title || "",
        location: updatedProfile.location || "",
        linkedin_url: updatedProfile.linkedin_url || "",
        github_url: updatedProfile.github_url || "",
        profile_summary: updatedProfile.profile_summary || "",
      });

      setIsEditing(false);

      showToast(
        "success",
        "Profile updated successfully!",
        "Your profile information has been saved.",
      );
    } catch (err) {
      console.error("Failed to update profile:", err);

      const axiosError = err as {
        response?: {
          data?: Record<string, unknown>;
        };
      };

      const responseData = axiosError.response?.data;

      let errorMessage = "Unable to update your profile. Please try again.";

      if (responseData && typeof responseData === "object") {
        const messages = Object.entries(responseData).flatMap(
          ([field, value]) => {
            const values = Array.isArray(value) ? value : [value];

            return values
              .filter((item): item is string => typeof item === "string")
              .map((message) =>
                field === "non_field_errors"
                  ? message
                  : `${field.replaceAll("_", " ")}: ${message}`,
              );
          },
        );

        if (messages.length > 0) {
          errorMessage = messages.join(" ");
        }
      }

      setError(errorMessage);

      showToast("error", "Profile update failed", errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="profile-loading">
        <LoaderCircle size={32} className="profile-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (error && !profile.id) {
    return (
      <div className="profile-page">
        <div className="profile-error-state">
          <AlertCircle size={32} />
          <h2>Unable to load profile</h2>
          <p>{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="profile-retry-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal and professional information.</p>
        </div>

        {!isEditing && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={handleEdit}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-layout">
        {/* Profile Overview */}
        <aside className="profile-overview">
          <div className="profile-overview-card">
            <div className="profile-avatar">{initials}</div>

            <h2>{fullName}</h2>

            <p className="profile-overview-title">
              {profile.professional_title || "Add your professional title"}
            </p>

            {profile.location && (
              <span className="profile-overview-location">
                <MapPin size={15} />
                {profile.location}
              </span>
            )}

            <div className="profile-overview-divider" />

            <div className="profile-overview-detail">
              <Mail size={17} />
              <span>{profile.email}</span>
            </div>

            <div className="profile-overview-detail">
              <Phone size={17} />
              <span>{profile.phone_number || "No phone number added"}</span>
            </div>

            <div className="profile-completion">
              <div className="profile-completion-heading">
                <span>Profile information</span>
                <strong>
                  {
                    [
                      profile.first_name,
                      profile.last_name,
                      profile.phone_number,
                      profile.professional_title,
                      profile.location,
                      profile.linkedin_url,
                      profile.github_url,
                      profile.profile_summary,
                    ].filter((value) => value.trim()).length
                  }
                  /8
                </strong>
              </div>

              <div className="profile-completion-track">
                <div
                  className="profile-completion-fill"
                  style={{
                    width: `${
                      ([
                        profile.first_name,
                        profile.last_name,
                        profile.phone_number,
                        profile.professional_title,
                        profile.location,
                        profile.linkedin_url,
                        profile.github_url,
                        profile.profile_summary,
                      ].filter((value) => value.trim()).length /
                        8) *
                      100
                    }%`,
                  }}
                />
              </div>

              <p>Complete your information to build a stronger profile.</p>
            </div>
          </div>
        </aside>

        {/* Profile Form */}
        <section className="profile-details">
          <form onSubmit={handleSubmit}>
            <div className="profile-section-card">
              <div className="profile-section-heading">
                <div className="profile-section-icon">
                  <UserRound size={19} />
                </div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Your basic account information.</p>
                </div>
              </div>

              <div className="profile-form-grid">
                <div className="profile-form-group">
                  <label htmlFor="first_name">
                    First Name <span>*</span>
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    required
                    maxLength={150}
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="last_name">
                    Last Name <span>*</span>
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    required
                    maxLength={150}
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    type="email"
                    value={profile.email}
                    disabled
                  />
                  <small>Email address cannot be changed here.</small>
                </div>

                <div className="profile-form-group">
                  <label htmlFor="phone_number">Phone Number</label>
                  <input
                    id="phone_number"
                    name="phone_number"
                    type="tel"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    maxLength={20}
                    placeholder="e.g. +63 912 345 6789"
                  />
                </div>
              </div>
            </div>

            <div className="profile-section-card">
              <div className="profile-section-heading">
                <div className="profile-section-icon professional">
                  <BriefcaseBusiness size={19} />
                </div>

                <div>
                  <h2>Professional Information</h2>
                  <p>Showcase your career and professional background.</p>
                </div>
              </div>

              <div className="profile-form-grid">
                <div className="profile-form-group">
                  <label htmlFor="professional_title">Professional Title</label>
                  <input
                    id="professional_title"
                    name="professional_title"
                    type="text"
                    value={formData.professional_title}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    maxLength={150}
                    placeholder="e.g. Frontend Developer"
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="location">Location</label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    maxLength={150}
                    placeholder="e.g. Manila, Philippines"
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="linkedin_url">
                    <BriefcaseBusiness size={15} />
                    LinkedIn URL
                  </label>
                  <input
                    id="linkedin_url"
                    name="linkedin_url"
                    type="url"
                    value={formData.linkedin_url}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    maxLength={500}
                    placeholder="https://linkedin.com/in/yourname"
                  />
                </div>

                <div className="profile-form-group">
                  <label htmlFor="github_url">
                    <BriefcaseBusiness size={15} />
                    GitHub URL
                  </label>
                  <input
                    id="github_url"
                    name="github_url"
                    type="url"
                    value={formData.github_url}
                    onChange={handleInputChange}
                    disabled={!isEditing || isSaving}
                    maxLength={500}
                    placeholder="https://github.com/yourname"
                  />
                </div>
              </div>
            </div>

            <div className="profile-section-card">
              <div className="profile-section-heading">
                <div className="profile-section-icon summary">
                  <FileText size={19} />
                </div>

                <div>
                  <h2>Profile Summary</h2>
                  <p>
                    A short introduction about your professional background.
                  </p>
                </div>
              </div>

              <div className="profile-form-group profile-summary-group">
                <label htmlFor="profile_summary">About Me</label>
                <textarea
                  id="profile_summary"
                  name="profile_summary"
                  value={formData.profile_summary}
                  onChange={handleInputChange}
                  disabled={!isEditing || isSaving}
                  maxLength={2000}
                  rows={6}
                  placeholder="Write a short summary about your skills, experience, and career goals..."
                />

                <small>{formData.profile_summary.length}/2000 characters</small>
              </div>
            </div>

            {error && (
              <div className="profile-form-error" role="alert">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            {isEditing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
                  disabled={isSaving}
                >
                  <X size={17} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <LoaderCircle size={17} className="profile-spinner" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
