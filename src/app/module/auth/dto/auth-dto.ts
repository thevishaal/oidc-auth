import { z } from "zod";

//* 1. sign up input
export const signUpInput = z.object({
  firstName: z
    .string()
    .min(2, "First name must be a 2 characters long")
    .max(50, "First name cannot be 50 characters long"),
  lastName: z.string().optional(),
  email: z.email().nonempty("Email is required"),
  password: z.string().nonempty("Password is required").min(6),
});

//* 2. verify email input
export const verifyEmailInput = z.object({
  token: z.string().nonempty(),
});

//* 3. sign in input
export const signInInput = z.object({
  email: z.email().nonempty("Email is required"),
  password: z
    .string("Password must be a string")
    .nonempty("Password is required"),
});

//* 4. forgot password input
export const forgotPasswordInput = z.object({
  email: z.email(),
});

//* 5. reset password input
export const resetPasswordInput = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().nonempty("Password is required").min(6),
});

//* 6. change password input
export const changePasswordInput = z.object({
  oldPassword: z.string().nonempty("Password is required"),
  newPassword: z.string().nonempty("Password is required").min(6),
});

//* type all input
export type SignUpInputType = z.infer<typeof signUpInput>;
export type VerifyEmailInputType = z.infer<typeof verifyEmailInput>;
export type SignInInputType = z.infer<typeof signInInput>;
export type ForgotPasswordInputType = z.infer<typeof forgotPasswordInput>;
export type ResetPasswordInputType = z.infer<typeof resetPasswordInput>;
export type ChangePasswordInputType = z.infer<typeof changePasswordInput>;
