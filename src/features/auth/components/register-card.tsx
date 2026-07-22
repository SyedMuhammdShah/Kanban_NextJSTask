"use client";

import { useState } from "react";
import Link from "next/link";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/slices/auth.slice";
import { useRouter } from "next/navigation";
import { useToast } from "@/providers/toast-provider";
import { Spinner } from "@/components/ui/spinner";

export default function RegisterCard() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const dispatch = useAppDispatch();
  const router = useRouter();
  const { toast } = useToast();

  async function handleSyncUser(user: any, token: string) {
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email.split("@")[0],
      photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.displayName}`,
    };

    try {
      await fetch("/api/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
    } catch (e) {
      console.error("Failed to sync user:", e);
    }

    localStorage.setItem("auth-token", token);
    localStorage.setItem("auth-user", JSON.stringify(userData));
    document.cookie = `auth-token=${token}; path=/; max-age=86400`;

    dispatch(setCredentials({ user: userData, accessToken: token }));
    toast.success("Welcome!", `Account created as ${userData.displayName}`);
    router.push("/dashboard");
  }

  async function handleGoogleSignIn() {
    setLoading(true);
    setErrorMsg("");
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      await handleSyncUser(result.user, token);
    } catch (err: any) {
      console.error("Google sign-in error:", err);
      const msg = err.message || "Failed to sign up with Google";
      setErrorMsg(msg);
      toast.error("Authentication Error", msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!name.trim()) {
      setErrorMsg("Full name is required");
      return;
    }

    if (!email.trim()) {
      setErrorMsg("Email address is required");
      return;
    }

    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      localStorage.setItem("auth-token", data.token);
      localStorage.setItem("auth-user", JSON.stringify(data.user));
      document.cookie = `auth-token=${data.token}; path=/; max-age=86400`;

      dispatch(setCredentials({ user: data.user, accessToken: data.token }));
      toast.success("Account Created!", `Welcome to Kanban Flow, ${data.user.displayName}`);
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Email registration error:", err);
      const msg = err.message || "Failed to create account";
      setErrorMsg(msg);
      toast.error("Registration Failed", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-4 font-sans antialiased">
      {/* 1152px Split Container */}
      <div className="flex w-full max-w-[1152px] min-h-[720px] overflow-hidden rounded-2xl bg-white border border-[#E2E8F0] shadow-[0px_20px_40px_-15px_rgba(0,0,0,0.08)] flex-col lg:flex-row">
        
        {/* Left Form Panel */}
        <div className="flex w-full lg:w-[576px] flex-col justify-between p-8 sm:p-12 lg:p-[64px] bg-white">
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0058BE] shadow-xs">
              <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </div>
            <span className="font-['Inter'] text-[18px] font-semibold tracking-tight text-[#141B2B]">
              Kanban Flow
            </span>
          </div>

          {/* Form Content */}
          <div className="my-auto py-4">
            <h1 className="font-['Inter'] text-[24px] font-semibold leading-[32px] tracking-tight text-[#141B2B]">
              Create an account
            </h1>
            <p className="mt-1 pb-4 font-['Inter'] text-[14px] leading-[20px] text-[#424754]">
              Start organizing your tasks with real-time collaboration.
            </p>

            {errorMsg && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-600">
                {errorMsg}
              </div>
            )}

            {/* Google Sign-Up Button */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex h-[38px] w-full items-center justify-center gap-3 rounded-lg border border-[#C2C6D6] bg-white px-4 transition-all hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <Spinner size={18} className="text-[#0058BE]" />
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span className="font-['Inter'] text-[13px] font-medium text-[#141B2B]">
                    Continue with Google
                  </span>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="my-4 flex items-center gap-4">
              <div className="h-[1px] flex-1 bg-[#C2C6D6]" />
              <span className="font-['Inter'] text-[11px] font-medium uppercase tracking-[1.2px] text-[#727785]">
                OR REGISTER WITH EMAIL
              </span>
              <div className="h-[1px] flex-1 bg-[#C2C6D6]" />
            </div>

            {/* Registration Form */}
            <form onSubmit={handleEmailRegister} className="flex flex-col gap-3">
              <div>
                <label className="mb-1 block font-['Inter'] text-[13px] font-medium text-[#141B2B]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="h-[36px] w-full rounded-lg border border-[#C2C6D6] bg-white px-4 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none transition-all focus:border-[#0058BE] focus:ring-1 focus:ring-[#0058BE]"
                />
              </div>

              <div>
                <label className="mb-1 block font-['Inter'] text-[13px] font-medium text-[#141B2B]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="h-[36px] w-full rounded-lg border border-[#C2C6D6] bg-white px-4 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none transition-all focus:border-[#0058BE] focus:ring-1 focus:ring-[#0058BE]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-['Inter'] text-[13px] font-medium text-[#141B2B]">
                    Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-[36px] w-full rounded-lg border border-[#C2C6D6] bg-white pl-3 pr-9 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none transition-all focus:border-[#0058BE] focus:ring-1 focus:ring-[#0058BE]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 text-[#727785] transition-colors hover:text-[#141B2B]"
                    >
                      {showPassword ? (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a8.995 8.995 0 014.122-.963c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m-6.16-6.161a3 3 0 104.243 4.243M3 3l18 18" />
                        </svg>
                      ) : (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-['Inter'] text-[13px] font-medium text-[#141B2B]">
                    Confirm Password
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="h-[36px] w-full rounded-lg border border-[#C2C6D6] bg-white pl-3 pr-9 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none transition-all focus:border-[#0058BE] focus:ring-1 focus:ring-[#0058BE]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 text-[#727785] transition-colors hover:text-[#141B2B]"
                    >
                      {showConfirmPassword ? (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a8.995 8.995 0 014.122-.963c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m-6.16-6.161a3 3 0 104.243 4.243M3 3l18 18" />
                        </svg>
                      ) : (
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-3 flex h-[36px] w-full items-center justify-center rounded-lg bg-[#0058BE] font-['Inter'] text-[13px] font-bold text-white shadow-[0px_10px_15px_-3px_rgba(0,88,190,0.2)] transition-all hover:bg-[#0048a0] active:scale-[0.99] disabled:opacity-50"
              >
                {loading ? <Spinner size={18} className="text-white" /> : "Create Account"}
              </button>
            </form>
          </div>

          {/* Footer Links */}
          <div className="flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-[#E2E8F0] gap-2">
            <span className="font-['Inter'] text-[14px] text-[#424754]">
              Already have an account?{" "}
              <Link href="/auth/login" className="font-medium text-[#0058BE] hover:underline">
                Sign in
              </Link>
            </span>
            <div className="flex items-center gap-4 font-['Inter'] text-[12px] text-[#727785]">
              <a href="#" className="hover:underline">Terms</a>
              <a href="#" className="hover:underline">Privacy</a>
            </div>
          </div>
        </div>

        {/* Right Illustration Panel */}
        <div className="relative hidden lg:flex w-[576px] flex-col justify-center items-center p-12 bg-[#F0F4FF] border-l border-[#E2E8F0] overflow-hidden">
          <div className="relative flex flex-col justify-between w-[480px] h-[480px] p-6 rounded-[40px] bg-white/60 border border-white/80 shadow-lg">
            <div className="flex w-full items-center gap-2 pb-2">
              <div className="h-3 w-3 rounded-full bg-red-400" />
              <div className="h-3 w-3 rounded-full bg-emerald-400" />
              <div className="h-3 w-3 rounded-full bg-blue-400" />
            </div>

            <div className="grid grid-cols-3 gap-3 w-full h-[320px]">
              <div className="flex flex-col gap-2.5">
                <div className="h-10 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
                <div className="h-20 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
                <div className="h-14 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="flex h-16 w-full items-center justify-center rounded-lg border-2 border-[#0058BE]/30 bg-[#0058BE]/10 shadow-xs">
                  <svg className="h-5 w-5 text-[#0058BE]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="h-10 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
                <div className="h-28 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
              </div>
              <div className="flex flex-col gap-2.5">
                <div className="h-24 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
                <div className="h-14 w-full rounded-lg bg-white shadow-xs border border-[#E2E8F0]" />
              </div>
            </div>

            <div className="absolute -bottom-3 -left-3 flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xl">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="font-['Inter'] text-xs font-semibold text-[#141B2B]">Task Completed</p>
                <p className="font-['Inter'] text-[11px] text-[#424754]">Real-time status sync</p>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center max-w-[416px]">
            <h2 className="font-['Inter'] text-[24px] font-semibold leading-[32px] tracking-tight text-[#141B2B]">
              Streamline your workflow
            </h2>
            <p className="mt-2 font-['Inter'] text-[14px] leading-[20px] text-[#424754]">
              Manage tasks effortlessly with real-time drag-and-drop collaboration across your entire team.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
