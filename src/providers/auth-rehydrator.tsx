"use client";

import { useEffect } from "react";
import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/slices/auth.slice";

export default function AuthRehydrator({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const token = localStorage.getItem("auth-token");
    const userStr = localStorage.getItem("auth-user");
    if (token && userStr) {
      try {
        const user: User = JSON.parse(userStr);
        dispatch(setCredentials({ user, accessToken: token }));
      } catch {
        localStorage.removeItem("auth-token");
        localStorage.removeItem("auth-user");
      }
    }
  }, [dispatch]);

  return <>{children}</>;
}
