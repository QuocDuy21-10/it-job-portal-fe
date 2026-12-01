import { baseApi } from "@/lib/redux/api";
import {
  AccountResponse,
  LoginFormData,
  LoginResponse,
  RegisterFormData,
  ForgotPasswordFormData,
  ChangePasswordFormData,
  SetPasswordFormData,
  RequestAccountDeletionFormData,
} from "../schemas/auth.schema";
import { ApiResponse } from "@/shared/base/api-response.base";

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ApiResponse<LoginResponse>, LoginFormData>({
      query: (credentials: LoginFormData) => ({
        url: "/auth/login",
        method: "POST",
        data: credentials,
      }),
      // Invalidate cache sau khi login thành công
      invalidatesTags: ["Auth"],
    }),

    adminLogin: builder.mutation<ApiResponse<LoginResponse>, LoginFormData>({
      query: (credentials: LoginFormData) => ({
        url: "/auth/admin/login",
        method: "POST",
        data: credentials,
      }),
      invalidatesTags: ["Auth"],
    }),

    getMe: builder.query<ApiResponse<AccountResponse>, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
      // Provide tag để có thể invalidate cache
      providesTags: ["Auth"],
    }),

    register: builder.mutation<ApiResponse<LoginResponse>, RegisterFormData>({
      query: (userData: RegisterFormData) => ({
        url: "/auth/register",
        method: "POST",
        data: userData,
      }),
      invalidatesTags: ["Auth"],
    }),

    verifyEmail: builder.mutation<
      ApiResponse<{ message: string }>,
      { email: string; code: string }
    >({
      query: (data) => ({
        url: "/auth/verify",
        method: "POST",
        data,
      }),
    }),

    resendCode: builder.mutation<
      ApiResponse<{ message: string }>,
      { email: string }
    >({
      query: (data) => ({
        url: "/auth/resend-code",
        method: "POST",
        data,
      }),
    }),

    logout: builder.mutation<ApiResponse<any>, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
      // Invalidate tất cả cache khi logout
      invalidatesTags: ["Auth", "User", "Company", "Job", "Resume"],
    }),

    googleLogin: builder.mutation<
      ApiResponse<LoginResponse>,
      { idToken: string }
    >({
      query: (data) => ({
        url: "/auth/google/login",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Auth"],
    }),

    changePassword: builder.mutation<
      ApiResponse<{ message: string }>,
      ChangePasswordFormData
    >({
      query: (data) => ({
        url: "/auth/change-password",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Auth"],
    }),

    setPassword: builder.mutation<
      ApiResponse<{ message: string }>,
      SetPasswordFormData
    >({
      query: (data) => ({
        url: "/auth/set-password",
        method: "POST",
        data: { newPassword: data.newPassword },
      }),
      invalidatesTags: ["Auth"],
    }),

    forgotPassword: builder.mutation<
      ApiResponse<{ message: string }>,
      ForgotPasswordFormData
    >({
      query: (data) => ({
        url: "/auth/forgot-password",
        method: "POST",
        data,
      }),
    }),

    resetPassword: builder.mutation<
      ApiResponse<{ message: string }>,
      { token: string; email: string; newPassword: string }
    >({
      query: (data) => ({
        url: "/auth/reset-password",
        method: "POST",
        data,
      }),
    }),

    requestAccountDeletion: builder.mutation<
      ApiResponse<{ message: string; scheduledDeletionAt: string }>,
      RequestAccountDeletionFormData
    >({
      query: (data) => ({
        url: "/auth/account",
        method: "DELETE",
        data,
      }),
      invalidatesTags: ["Auth", "User"],
    }),

    cancelAccountDeletion: builder.mutation<
      ApiResponse<{ message: string }>,
      void
    >({
      query: () => ({
        url: "/auth/account/cancel-deletion",
        method: "POST",
      }),
      invalidatesTags: ["Auth", "User"],
    }),

    cancelAccountDeletionByToken: builder.mutation<
      ApiResponse<{ message: string }>,
      { token: string }
    >({
      query: (data) => ({
        url: "/auth/account/cancel-deletion-by-token",
        method: "POST",
        data,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useAdminLoginMutation,
  useGetMeQuery,
  useLazyGetMeQuery,
  useRegisterMutation,
  useVerifyEmailMutation,
  useResendCodeMutation,
  useLogoutMutation,
  useGoogleLoginMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useSetPasswordMutation,
  useRequestAccountDeletionMutation,
  useCancelAccountDeletionMutation,
  useCancelAccountDeletionByTokenMutation,
} = authApi;
