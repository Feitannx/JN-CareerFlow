import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";

import loginIllustration from "../assets/illustrations/login.svg";
import { loginSchema, type LoginFormData } from "../utils/authSchemas";
import { loginUser } from "../services/authService";
import "../styles/LoginPage.css";

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setApiError("");

    try {
      const tokens = await loginUser(data);

      // Store authentication tokens for this browser session.
      sessionStorage.setItem("accessToken", tokens.access);
      sessionStorage.setItem("refreshToken", tokens.refresh);

      // Redirect to the dashboard after successful login.
      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const serverMessage = error.response?.data?.detail;

        setApiError(
          typeof serverMessage === "string"
            ? serverMessage
            : "Unable to sign in. Please check your email and password.",
        );
      } else {
        setApiError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        {/* Left Illustration Panel */}
        <section className="login-visual">
          <div className="visual-content">
            <span className="visual-label">YOUR CAREER COMPANION</span>

            <h1>
              Your next opportunity
              <span> starts here.</span>
            </h1>

            <p>
              Keep your job applications organized, prepare for interviews, and
              take control of your career journey.
            </p>
          </div>

          <div className="visual-image">
            <img
              src={loginIllustration}
              alt="Person working on a laptop while exploring career opportunities"
            />
          </div>

          <div className="visual-footer">
            <span>Plan your next move.</span>
            <span>Build your future.</span>
          </div>
        </section>

        {/* Right Login Panel */}
        <section className="login-panel">
          <div className="login-container">
            {/* Brand Identity */}
            <div className="login-brand">
              <div className="brand-mark">JN</div>

              <div className="brand-copy">
                <h2>CareerFlow</h2>
                <p>Your career journey, organized.</p>
              </div>
            </div>

            {/* Login Header */}
            <div className="login-header">
              <h2>Welcome Back</h2>
              <p>Sign in to continue your career journey.</p>
            </div>

            {/* Login Form */}
            <form
              className="login-form"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              {/* Email Address */}
              <div className="form-group">
                <label htmlFor="email">Email Address</label>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "login-email-error" : undefined
                  }
                  {...register("email")}
                />

                {errors.email && (
                  <span id="login-email-error" className="login-field-error">
                    {errors.email.message}
                  </span>
                )}
              </div>

              {/* Password */}
              <div className="form-group">
                <div className="password-label">
                  <label htmlFor="password">Password</label>

                  <Link to="/forgot-password">Forgot password?</Link>
                </div>

                <div className="password-input">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "login-password-error" : undefined
                    }
                    {...register("password")}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                {errors.password && (
                  <span id="login-password-error" className="login-field-error">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* API Error Message */}
              {apiError && (
                <p className="login-field-error" role="alert">
                  {apiError}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                className="login-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* Registration Link */}
            <p className="register-prompt">
              Don't have an account?{" "}
              <Link to="/register">Create an account</Link>
            </p>

            {/* Resend Verification Link */}
            <p className="register-prompt">
              Haven't verified your email?{" "}
              <Link to="/resend-verification">Resend verification email</Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default LoginPage;
