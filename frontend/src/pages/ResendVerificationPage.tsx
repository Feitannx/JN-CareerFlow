import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import { resendVerificationEmail } from "../services/authService";

import registerIllustration from "../assets/illustrations/verify.svg";
import "../styles/RegisterPage.css";

function ResendVerificationPage() {
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | "">(
    "",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setFeedback("");
    setFeedbackType("");
    setIsSubmitting(true);

    try {
      const response = await resendVerificationEmail(email);

      setFeedback(response.detail);
      setFeedbackType("success");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setFeedback(
          error.response?.data?.email?.[0] ||
            "Unable to process your request. Please try again.",
        );
      } else {
        setFeedback("An unexpected error occurred. Please try again.");
      }

      setFeedbackType("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-layout">
        {/* Left Illustration Panel */}
        <section className="register-visual">
          <div className="register-visual-content">
            <span className="register-visual-label">
              KEEP YOUR ACCOUNT SECURE
            </span>

            <h1>
              One more step
              <span> to get started.</span>
            </h1>

            <p>
              Verify your email address to access your JN CareerFlow account and
              manage your career journey.
            </p>
          </div>

          <div className="register-visual-image">
            <img
              src={registerIllustration}
              alt="Illustration representing account verification"
            />
          </div>

          <div className="register-visual-footer">
            <span>Stay organized.</span>
            <span>Move forward.</span>
          </div>
        </section>

        {/* Right Resend Verification Panel */}
        <section className="register-panel">
          <div className="register-container">
            {/* Brand Identity */}
            <div className="register-brand">
              <div className="register-brand-mark">JN</div>

              <div className="register-brand-copy">
                <h2>JN CareerFlow</h2>
                <p>Your career journey, organized.</p>
              </div>
            </div>

            {/* Page Header */}
            <div className="register-header">
              <h2>Resend Verification Email</h2>
              <p>
                Enter your registered email address and we'll send you a new
                verification link.
              </p>
            </div>

            {/* Resend Form */}
            <form className="register-form" onSubmit={handleSubmit} noValidate>
              <div className="register-form-group">
                <label htmlFor="resend_email">Email Address</label>

                <input
                  id="resend_email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="register-button"
                disabled={isSubmitting || !email.trim()}
              >
                {isSubmitting ? "Sending..." : "Resend Verification Email"}
              </button>
            </form>

            {feedback && (
              <p className={`register-feedback ${feedbackType}`} role="status">
                {feedback}
              </p>
            )}

            {/* Login Link */}
            <p className="register-login-prompt">
              Remembered your password? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ResendVerificationPage;
