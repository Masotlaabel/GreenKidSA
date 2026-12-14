"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { X, Eye, EyeOff, Mail, LockKeyhole, UserRound, ArrowRight } from "lucide-react";
import TruckLoader from "@/components/TruckLoader";
import ModalFocusBoundary from "@/components/ModalFocusBoundary";

const LOGIN_ANIMATION_MS = 5000;

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "login" | "signup";
}

export default function AuthModal({ isOpen, onClose, defaultMode = "login" }: AuthModalProps) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(defaultMode);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");

    let result: { error?: string };
    if (mode === "login") {
      // Start authentication immediately. Only the visible login overlay waits.
      const animation = new Promise<void>((resolve) => {
        window.setTimeout(resolve, LOGIN_ANIMATION_MS);
      });
      [result] = await Promise.all([
        login(form.email, form.password).catch(() => ({
          error: "We couldn't connect. Please check your connection and try again.",
        })),
        animation,
      ]);
    } else {
      if (form.password.length < 8) {
        setError("Password must be at least 8 characters");
        setLoading(false);
        return;
      }
      result = await signup(form.name, form.email, form.password).catch(() => ({
        error: "We couldn't connect. Please check your connection and try again.",
      }));
    }

    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      window.dispatchEvent(new Event(mode === 'login' ? 'gksa:login' : 'gksa:sign_up'));
      onClose();
      setForm({ name: "", email: "", password: "" });
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "login" ? "signup" : "login"));
    setError("");
    setForm({ name: "", email: "", password: "" });
  };

  return (
    <ModalFocusBoundary className="auth-overlay">
      <div className="auth-ribbons" aria-hidden="true"><i className="auth-ribbon" /><i className="auth-ribbon" /><i className="auth-ribbon" /></div>
      <div className="auth-panel" role="dialog" aria-modal="true" aria-labelledby="auth-heading">
        <span className="auth-corner" aria-hidden="true" /><span className="auth-corner auth-corner-bottom" aria-hidden="true" />
        <button onClick={onClose} className="auth-close" aria-label="Close sign in"><X className="h-4 w-4" aria-hidden="true" /></button>
        <div className="auth-content" aria-hidden={loading}>
          <div className="auth-brand"><img src="/brand/greenkid-emblem.svg" width="30" height="30" alt="" /><span>GreenKidSA<small>YOUR ENVIRONMENTAL WORKSPACE</small></span></div>
          <h2 className="auth-heading" id="auth-heading">{mode === "login" ? <>Welcome <em>back.</em></> : <>Create <em>account.</em></>}</h2>
          <p className="auth-subtitle">{mode === "login" ? "Sign in to your GreenKidSA workspace." : "Join your community. Make every collection count."}</p>

          <div className="auth-tabs">
            {(["login", "signup"] as const).map((tab) => (
              <button key={tab} aria-pressed={mode === tab} onClick={() => { setMode(tab); setError(""); setForm({ name: "", email: "", password: "" }); }}>
                {tab === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="auth-form" aria-busy={loading}>
            {mode === "signup" && (
              <div><label htmlFor="auth-name">Full Name</label><div className="auth-field"><UserRound aria-hidden="true" />
                <input id="auth-name" name="name" type="text" required value={form.name} onChange={handleChange} placeholder="Jane Doe" autoComplete="name" />
              </div></div>
            )}
            <div><label htmlFor="auth-email">Email Address</label><div className="auth-field"><Mail aria-hidden="true" />
              <input id="auth-email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="you@example.com" autoComplete="email" />
            </div></div>
            <div><label htmlFor="auth-password">Password</label><div className="auth-field"><LockKeyhole aria-hidden="true" />
              <input id="auth-password" name="password" type={showPassword ? "text" : "password"} required value={form.password} onChange={handleChange} placeholder={mode === "signup" ? "At least 8 characters" : "Your password"} autoComplete={mode === "login" ? "current-password" : "new-password"} />
              <button type="button" onClick={() => setShowPassword((s) => !s)} className="auth-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div></div>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <button type="submit" disabled={loading} className="app-primary auth-submit">
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <p className="auth-footnote">{mode === "login" ? "Don't have an account?" : "Already have an account?"}<button onClick={switchMode}>{mode === "login" ? "Sign up" : "Sign in"}</button></p>
        </div>
        {loading && <div className="auth-loading-layer"><TruckLoader message={mode === "login" ? "Signing you in…" : "Creating your account…"} /></div>}
      </div>
    </ModalFocusBoundary>
  );
}
