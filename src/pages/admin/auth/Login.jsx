import React from "react";
import axios from "axios"; // Keeping this for the instance, or import your custom 'api'
import { useFormik } from "formik";
import * as Yup from "yup";
import { Lock, Mail, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import api from "../../../api/api";


export default function Login() {
  // --- Validation Schema ---
  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Please enter a valid business email")
      .required("Email is required"),
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
  });

  // --- Formik Logic ---
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        // --- Step 2: Removed hardcoded URL ---
        // We only use the endpoint path now: "/auth/login"
        const res = await api.post("/auth/login", values);
        const { token, user } = res.data;

        localStorage.setItem("token", token);
        localStorage.setItem("role_id", user.role_id);
        localStorage.setItem("user_id", user.id);
        localStorage.setItem("location_id", user.location_id);

        const routes = {
          1: "/admin/dashboard",
          2: "/agent/dashboard",
          3: "/supervisor/dashboard",
          4: "/manager/dashboard",
          5: "/kiosk",
        };

        window.location.href = routes[user.role_id] || "/";
      } catch (err) {
        alert(
          "Login failed: " +
            (err.response?.data?.error || "Invalid Credentials"),
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* UI Remains Exactly the same to maintain your professional SaaS style */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#164778] items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <svg width="100%" height="100%">
            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="white"
                strokeWidth="1"
              />
            </pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="z-10 text-center p-12">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-lg rounded-3xl flex items-center justify-center mx-auto mb-8 border border-white/20 shadow-2xl">
            <ShieldCheck size={40} className="text-blue-300" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-4">
            Queue<span className="text-blue-400">Logic</span> OS
          </h1>
          <p className="text-blue-100/60 text-lg font-medium max-w-md mx-auto">
            Advanced multi-tenant queue management for modern enterprise
            environments.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center lg:text-left">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
              Welcome Back
            </h2>
            <p className="text-slate-500 font-medium">
              Please enter your workspace details
            </p>
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                Email Address
              </label>
              <div className="relative group">
                <div
                  className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                    formik.errors.email && formik.touched.email
                      ? "text-red-400"
                      : "text-slate-400 group-focus-within:text-[#164778]"
                  }`}
                >
                  <Mail size={18} />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="name@company.com"
                  className={`w-full bg-white border rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${
                    formik.errors.email && formik.touched.email
                      ? "border-red-300 focus:ring-4 focus:ring-red-500/10"
                      : "border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-[#164778]"
                  }`}
                  {...formik.getFieldProps("email")}
                />
              </div>
              {formik.errors.email && formik.touched.email && (
                <div className="flex items-center gap-1 text-red-500 text-[10px] font-bold mt-1 ml-1">
                  <AlertCircle size={12} /> {formik.errors.email}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">
                Password
              </label>
              <div className="relative group">
                <div
                  className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                    formik.errors.password && formik.touched.password
                      ? "text-red-400"
                      : "text-slate-400 group-focus-within:text-[#164778]"
                  }`}
                >
                  <Lock size={18} />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="••••••••"
                  className={`w-full bg-white border rounded-2xl pl-12 pr-4 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${
                    formik.errors.password && formik.touched.password
                      ? "border-red-300 focus:ring-4 focus:ring-red-500/10"
                      : "border-slate-200 focus:ring-4 focus:ring-blue-500/10 focus:border-[#164778]"
                  }`}
                  {...formik.getFieldProps("password")}
                />
              </div>
              {formik.errors.password && formik.touched.password && (
                <div className="flex items-center gap-1 text-red-500 text-[10px] font-bold mt-1 ml-1">
                  <AlertCircle size={12} /> {formik.errors.password}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={formik.isSubmitting}
              className="w-full bg-[#164778] text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-900/20 hover:bg-blue-800 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {formik.isSubmitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Authenticating...
                </>
              ) : (
                "Sign In to Dashboard"
              )}
            </button>
          </form>

          <p className="mt-12 text-center text-slate-400 text-xs font-medium">
            Protected by enterprise-grade 256-bit encryption. <br />
            &copy; 2026 QueueLogic System
          </p>
        </div>
      </div>
    </div>
  );
}
