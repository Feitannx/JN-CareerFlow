import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  House,
  SearchX,
} from "lucide-react";

import "../styles/NotFoundPage.css";

function NotFoundPage() {
  const navigate = useNavigate();

  const isAuthenticated = Boolean(sessionStorage.getItem("accessToken"));

  const homePath = isAuthenticated ? "/dashboard" : "/login";
  const homeLabel = isAuthenticated ? "Back to Dashboard" : "Back to Login";

  return (
    <main className="not-found-page">
      <header className="not-found-header">
        <Link to={homePath} className="not-found-brand">
          <span className="not-found-brand-icon">JN</span>
          <span>CareerFlow</span>
        </Link>
      </header>

      <section className="not-found-content">
        <div className="not-found-illustration">
          <div className="not-found-circle not-found-circle-one" />
          <div className="not-found-circle not-found-circle-two" />

          <div className="not-found-icon-card">
            <SearchX size={64} strokeWidth={1.5} />
          </div>

          <span className="not-found-number">404</span>
          <div className="not-found-decoration">✦</div>
        </div>

        <div className="not-found-text">
          <span className="not-found-eyebrow">OOPS! SOMETHING WENT WRONG</span>

          <h1>
            Page not <span>found.</span>
          </h1>

          <p>
            We couldn't find the page you're looking for. It may have been
            moved, deleted, or the link might be incorrect.
          </p>

          <div className="not-found-actions">
            <Link to={homePath} className="not-found-primary-button">
              <House size={18} />
              <span>{homeLabel}</span>
              <ArrowRight size={17} />
            </Link>

            <button
              type="button"
              className="not-found-secondary-button"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft size={17} />
              <span>Go Back</span>
            </button>
          </div>

          <div className="not-found-help">
            <BriefcaseBusiness size={17} />
            <span>Your next career opportunity is just around the corner.</span>
          </div>
        </div>
      </section>

      <footer className="not-found-footer">
        <span>© {new Date().getFullYear()} JN CareerFlow</span>
        <span>Your career journey, organized.</span>
        <Link to="/privacy-policy">Privacy Policy</Link>
      </footer>
    </main>
  );
}

export default NotFoundPage;
