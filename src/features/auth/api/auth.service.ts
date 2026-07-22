import axiosInstance from "@/lib/axios";

export async function loginUser(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await axiosInstance.post<LoginResponse>("/auth/login", {
    ...credentials,
    expiresInMins: 30,
  });
  return data;
}

