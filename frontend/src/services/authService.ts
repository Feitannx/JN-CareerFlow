import api from "./api";

export interface RegisterData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirm: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

// Authenticated user's profile
export interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  professional_title: string;
  location: string;
  linkedin_url: string;
  github_url: string;
  profile_summary: string;
}

// Editable profile fields
export type UserProfileUpdate = Omit<UserProfile, "id" | "email">;

export const registerUser = async (data: RegisterData) => {
  const response = await api.post("/accounts/register/", data);
  return response.data;
};

export const resendVerificationEmail = async (email: string) => {
  const response = await api.post("/accounts/resend-verification/", {
    email,
  });

  return response.data;
};

export const loginUser = async (data: LoginData): Promise<AuthTokens> => {
  const response = await api.post<AuthTokens>("/accounts/login/", data);
  return response.data;
};

export const refreshAccessToken = async (refresh: string) => {
  const response = await api.post<{ access: string; refresh?: string }>(
    "/accounts/token/refresh/",
    { refresh },
  );

  return response.data;
};

// Retrieve the authenticated user's profile
export const getUserProfile = async (): Promise<UserProfile> => {
  const response = await api.get<UserProfile>("/accounts/profile/");
  return response.data;
};

// Update the authenticated user's profile
export const updateUserProfile = async (
  data: Partial<UserProfileUpdate>,
): Promise<UserProfile> => {
  const response = await api.patch<UserProfile>("/accounts/profile/", data);

  return response.data;
};

export const logoutUser = async () => {
  const refreshToken = sessionStorage.getItem("refreshToken");

  try {
    if (refreshToken) {
      await api.post("/accounts/logout/", {
        refresh: refreshToken,
      });
    }
  } finally {
    // Always clear local tokens, even if the logout request fails.
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");

    // Redirect to the login page.
    window.location.assign("/login");
  }
};
