import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import axios from "axios";

import api from "../services/api";

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();

  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const verifyEmail = async () => {
      const uid = searchParams.get("uid");
      const token = searchParams.get("token");

      if (!uid || !token) {
        setMessage("The verification link is incomplete.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get("/accounts/verify-email/", {
          params: { uid, token },
        });

        setMessage(response.data.detail);
        setIsSuccess(true);
      } catch (error: unknown) {
        if (axios.isAxiosError<{ detail?: string }>(error)) {
          setMessage(
            error.response?.data?.detail ||
              "Email verification failed. Please try again.",
          );
        } else {
          setMessage("An unexpected error occurred. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [searchParams]);

  return (
    <main className="verification-page">
      <div className="verification-card">
        <h1>Email Verification</h1>

        {isLoading ? (
          <p>Verifying your email address...</p>
        ) : (
          <>
            <p>{message}</p>

            {isSuccess && <p>Your JN CareerFlow account is now active.</p>}

            <Link to="/login" className="verification-link">
              Go to Login
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default VerifyEmailPage;
