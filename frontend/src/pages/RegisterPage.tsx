import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { registerUser } from "../services/authService";

import registerIllustration from "../assets/illustrations/register.svg";
import { registerSchema, type RegisterFormData } from "../utils/authSchemas";
import "../styles/RegisterPage.css";

function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [feedbackType, setFeedbackType] = useState<"success" | "error" | "">(
    "",
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      password_confirm: "",
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    setFeedback("");
    setFeedbackType("");

    try {
      await registerUser(data);

      setFeedback(
        "Account created successfully! Please check your email for the verification link.",
      );
      setFeedbackType("success");
    } catch (error: unknown) {
      if (
        axios.isAxiosError<{
          detail?: string;
          email?: string[];
          non_field_errors?: string[];
        }>(error)
      ) {
        const errorMessage =
          error.response?.data?.email?.[0] ||
          error.response?.data?.non_field_errors?.[0] ||
          error.response?.data?.detail ||
          "Registration failed. Please try again.";

        setFeedback(errorMessage);
      } else {
        setFeedback("An unexpected error occurred. Please try again.");
      }

      setFeedbackType("error");
    }
  };

  return (
    <main className="register-page">
      <div className="register-layout">
        {/* Left Illustration Panel */}
        <section className="register-visual">
          <div className="register-visual-content">
            <span className="register-visual-label">
              START YOUR CAREER JOURNEY
            </span>

            <h1>
              Make your next
              <span> move count.</span>
            </h1>

            <p>
              Create your account and bring your job applications, interviews,
              and career goals together in one place.
            </p>
          </div>

          <div className="register-visual-image">
            <img
              src={registerIllustration}
              alt="Illustration representing a person creating an account"
            />
          </div>

          <div className="register-visual-footer">
            <span>Stay organized.</span>
            <span>Move forward.</span>
          </div>
        </section>

        {/* Right Registration Panel */}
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

            {/* Registration Header */}
            <div className="register-header">
              <h2>Create Account</h2>
              <p>Get started by creating your free account.</p>
            </div>

            {/* Registration Form */}
            <form
              className="register-form"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className="register-name-fields">
                {/* First Name */}
                <div className="register-form-group">
                  <label htmlFor="first_name">First Name</label>

                  <input
                    id="first_name"
                    type="text"
                    placeholder="Enter first name"
                    autoComplete="given-name"
                    aria-invalid={Boolean(errors.first_name)}
                    aria-describedby={
                      errors.first_name ? "first-name-error" : undefined
                    }
                    {...register("first_name")}
                  />

                  {errors.first_name && (
                    <span
                      id="first-name-error"
                      className="register-field-error"
                    >
                      {errors.first_name.message}
                    </span>
                  )}
                </div>

                {/* Last Name */}
                <div className="register-form-group">
                  <label htmlFor="last_name">Last Name</label>

                  <input
                    id="last_name"
                    type="text"
                    placeholder="Enter last name"
                    autoComplete="family-name"
                    aria-invalid={Boolean(errors.last_name)}
                    aria-describedby={
                      errors.last_name ? "last-name-error" : undefined
                    }
                    {...register("last_name")}
                  />

                  {errors.last_name && (
                    <span id="last-name-error" className="register-field-error">
                      {errors.last_name.message}
                    </span>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="register-form-group">
                <label htmlFor="register_email">Email Address</label>

                <input
                  id="register_email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "register-email-error" : undefined
                  }
                  {...register("email")}
                />

                {errors.email && (
                  <span
                    id="register-email-error"
                    className="register-field-error"
                  >
                    {errors.email.message}
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="register-form-group">
                <label htmlFor="register_password">Password</label>

                <div className="register-password-input">
                  <input
                    id="register_password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "register-password-error" : undefined
                    }
                    {...register("password")}
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && (
                  <span
                    id="register-password-error"
                    className="register-field-error"
                  >
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* Confirm Password */}
              <div className="register-form-group">
                <label htmlFor="confirm_password">Confirm Password</label>

                <div className="register-password-input">
                  <input
                    id="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password_confirm)}
                    aria-describedby={
                      errors.password_confirm
                        ? "confirm-password-error"
                        : undefined
                    }
                    {...register("password_confirm")}
                  />

                  <button
                    type="button"
                    className="register-password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>

                {errors.password_confirm && (
                  <span
                    id="confirm-password-error"
                    className="register-field-error"
                  >
                    {errors.password_confirm.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="register-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            {feedback && (
              <p className={`register-feedback ${feedbackType}`} role="status">
                {feedback}
              </p>
            )}

            {/* Login Link */}
            <p className="register-login-prompt">
              Already have an account? <Link to="/login">Sign in</Link>
            </p>

            {/* Resend Verification Link */}
            <p className="register-login-prompt">
              Didn't receive a verification email?{" "}
              <Link to="/resend-verification">Resend email</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default RegisterPage;
