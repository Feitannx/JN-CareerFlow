import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, CalendarDays, Clock3, Trophy } from "lucide-react";

import {
  getDashboardStats,
  getRecentApplications,
  getUpcomingInterviews,
} from "../services/dashboardService";

import type {
  DashboardStats,
  RecentApplication,
  UpcomingInterview,
} from "../services/dashboardService";

import "../styles/DashboardPage.css";

function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [recentApplications, setRecentApplications] = useState<
    RecentApplication[]
  >([]);

  const [upcomingInterviews, setUpcomingInterviews] = useState<
    UpcomingInterview[]
  >([]);

  const applicationStatuses = [
    { label: "Wishlist", count: stats?.wishlist ?? 0 },
    { label: "Applied", count: stats?.applied ?? 0 },
    { label: "Assessment", count: stats?.assessment ?? 0 },
    { label: "Interview", count: stats?.interviews ?? 0 },
    { label: "Offer Received", count: stats?.offers_received ?? 0 },
    { label: "Rejected", count: stats?.rejected ?? 0 },
    { label: "Withdrawn", count: stats?.withdrawn ?? 0 },
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsData, applicationsData, interviewsData] = await Promise.all(
          [
            getDashboardStats(),
            getRecentApplications(),
            getUpcomingInterviews(),
          ],
        );

        setStats(statsData);
        setRecentApplications(applicationsData.slice(0, 5));
        setUpcomingInterviews(interviewsData);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
        setError("Unable to load dashboard data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="dashboard-page">
      {/* Welcome section */}
      <section className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">YOUR CAREER JOURNEY</span>
          <h2>Welcome back!</h2>
          <p>
            Keep track of your applications and stay focused on your next
            opportunity.
          </p>
        </div>
      </section>

      {/* Error message */}
      {error && <p className="dashboard-error">{error}</p>}

      {/* Statistics */}
      <section className="dashboard-stats">
        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon peach">
            <BriefcaseBusiness size={21} />
          </div>
          <span>Total Applications</span>
          <h3>{isLoading ? "..." : (stats?.total_applications ?? 0)}</h3>
          <small>All submitted applications</small>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon lavender">
            <Clock3 size={21} />
          </div>
          <span>Pending Applications</span>
          <h3>{isLoading ? "..." : (stats?.pending_applications ?? 0)}</h3>
          <small>Waiting for a response</small>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon mint">
            <CalendarDays size={21} />
          </div>
          <span>Interviews</span>
          <h3>{isLoading ? "..." : (stats?.interviews ?? 0)}</h3>
          <small>Scheduled interviews</small>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-icon primary">
            <Trophy size={21} />
          </div>
          <span>Offers Received</span>
          <h3>{isLoading ? "..." : (stats?.offers_received ?? 0)}</h3>
          <small>Job offers received</small>
        </div>
      </section>

      {/* Dashboard content */}
      <section className="dashboard-content-grid">
        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h3>Application Overview</h3>
              <p>Track the progress of your job applications.</p>
            </div>
          </div>

          {isLoading ? (
            <div className="dashboard-empty-state">
              <p>Loading application statistics...</p>
            </div>
          ) : stats && stats.total_applications > 0 ? (
            <div className="application-overview-list">
              {applicationStatuses.map((item) => {
                const percentage =
                  (item.count / stats.total_applications) * 100;

                return (
                  <div className="application-overview-item" key={item.label}>
                    <div className="application-overview-info">
                      <span>{item.label}</span>
                      <span>{item.count}</span>
                    </div>

                    <div className="application-progress-track">
                      <div
                        className="application-progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <BriefcaseBusiness size={32} />
              <h4>No applications yet</h4>
              <p>
                Your application statistics will appear here once you start
                tracking your job applications.
              </p>
            </div>
          )}
        </div>

        <div className="dashboard-panel">
          <div className="dashboard-panel-header">
            <div>
              <h3>Upcoming Interviews</h3>
              <p>Keep track of your interview schedule.</p>
            </div>

            <Link to="/interviews" className="dashboard-view-all">
              View All
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {isLoading ? (
            <div className="dashboard-empty-state">
              <p>Loading upcoming interviews...</p>
            </div>
          ) : upcomingInterviews.length > 0 ? (
            <div className="upcoming-interviews-list">
              {upcomingInterviews.map((interview) => {
                const formattedDate = new Date(
                  `${interview.scheduled_date}T00:00:00`,
                ).toLocaleDateString("en-PH", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                });

                const formattedTime = interview.scheduled_time
                  ? new Date(
                      `1970-01-01T${interview.scheduled_time}`,
                    ).toLocaleTimeString("en-PH", {
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : "Time not specified";

                const interviewType = interview.interview_type
                  .replace("_", " ")
                  .replace(/\b\w/g, (letter) => letter.toUpperCase());

                return (
                  <div className="upcoming-interview-item" key={interview.id}>
                    <div className="upcoming-interview-date">
                      <CalendarDays size={18} />
                      <div>
                        <strong>{formattedDate}</strong>
                        <small>{formattedTime}</small>
                      </div>
                    </div>

                    <div className="upcoming-interview-details">
                      <h4>{interview.job_title}</h4>
                      <p>{interview.company_name}</p>
                      <span>{interviewType}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="dashboard-empty-state">
              <CalendarDays size={32} />
              <h4>No upcoming interviews</h4>
              <p>Your scheduled interviews will appear here.</p>
            </div>
          )}
        </div>
      </section>

      {/* Recent applications */}
      <section className="dashboard-panel dashboard-recent-panel">
        <div className="dashboard-panel-header">
          <div>
            <h3>Recent Applications</h3>
            <p>Your latest job application activities.</p>
          </div>

          <Link to="/applications" className="dashboard-view-all">
            View All
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="dashboard-empty-state">
            <p>Loading recent applications...</p>
          </div>
        ) : recentApplications.length > 0 ? (
          <div className="recent-applications-list">
            {recentApplications.map((application) => {
              const applicationDate =
                application.date_applied || application.created_at;

              const formattedDate = new Date(
                applicationDate,
              ).toLocaleDateString("en-PH", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

              const statusLabel = application.status
                .replace("_", " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());

              return (
                <div className="recent-application-item" key={application.id}>
                  <div className="recent-application-details">
                    <h4>{application.job_title}</h4>
                    <p>{application.company_name}</p>
                  </div>

                  <div className="recent-application-meta">
                    <span
                      className={`application-status ${application.status}`}
                    >
                      {statusLabel}
                    </span>

                    <small>{formattedDate}</small>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="dashboard-empty-state">
            <BriefcaseBusiness size={32} />
            <h4>No recent applications</h4>
            <p>Start adding applications to see your recent activities here.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;
