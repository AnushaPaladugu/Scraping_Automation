import React from "react";
import { AlertCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const GoogleIcon: React.FC = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.23 1.16-3.26 0-6.02-2.2-7-5.16H1.01v3.14C3.05 21.18 7.21 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5 13.99c-.25-.73-.39-1.52-.39-2.33s.14-1.6.39-2.33V6.19H1.01A11.99 11.99 0 0 0 0 11.66c0 1.93.46 3.76 1.01 5.47L5 13.99z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.01 6.87l3.99 3.14c.98-2.96 3.74-5.26 7-5.26z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const { signInWithGoogle, authError, oauthConfigured, clearAuthError } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-center items-center px-4 py-12 font-sans relative overflow-hidden">
      {/* Subtle decorative background gradients */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg shadow-slate-200/60 p-8 space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-lg shadow-emerald-500/25 text-white font-bold text-2xl">
            J
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              JobScrape<span className="text-emerald-600">Auto</span>
            </h1>
            <p className="text-xs font-mono uppercase tracking-widest text-slate-500 mt-0.5">
              Automation Platform
            </p>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed pt-1">
            Sign in with your Google account to access company discovery, automated job scraping, and data exports.
          </p>
        </div>

        {/* Auth Error Alert */}
        {authError && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">{authError}</div>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-rose-500 hover:text-rose-700 font-semibold"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </div>
        )}

        {/* OAuth Setup Notice if credentials are not yet configured */}
        {!oauthConfigured && !authError && (
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              Google OAuth is not configured yet. Add your <code className="font-mono font-semibold">GOOGLE_CLIENT_ID</code> and{" "}
              <code className="font-mono font-semibold">GOOGLE_CLIENT_SECRET</code> in{" "}
              <code className="font-mono font-semibold">backend/.env</code> and restart the backend server.
            </div>
          </div>
        )}

        {/* Google Sign-In Button */}
        <button
          type="button"
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 font-semibold text-sm border border-slate-300 shadow-xs hover:shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        >
          <GoogleIcon />
          <span>Sign in with Google</span>
        </button>

        {/* Feature / Security Footer */}
        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Secured with Google OAuth 2.0 &amp; HTTP-only session cookies</span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>You will be redirected to the dashboard immediately after signing in</span>
          </div>
        </div>
      </div>
    </div>
  );
};
