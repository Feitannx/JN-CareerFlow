import { z } from "zod";

// ------------------------------------------------------------- Register Validations ---------------------------------------------------------
export const registerSchema = z
  .object({
    first_name: z
      .string()
      .trim()
      .min(1, "First name is required.")
      .max(150, "First name cannot exceed 150 characters."),

    last_name: z
      .string()
      .trim()
      .min(1, "Last name is required.")
      .max(150, "Last name cannot exceed 150 characters."),

    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .email("Please enter a valid email address."),

    password: z.string().min(8, "Password must be at least 8 characters."),

    password_confirm: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.password_confirm, {
    message: "Passwords do not match.",
    path: ["password_confirm"],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

// ------------------------------------------------------------- Login Validations ---------------------------------------------------------
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),

  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters."),
});

export type LoginFormData = z.infer<typeof loginSchema>;
