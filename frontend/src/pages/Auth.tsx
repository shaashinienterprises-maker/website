import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { motion } from "motion/react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { ME_KEY, errorMessage, loginWithEmail, loginWithGoogle, registerWithEmail, useMe } from "@/lib/auth";
import { beginSession } from "@/lib/session";
import { queryClient } from "@/lib/queryClient";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const BANNER = "https://images.unsplash.com/photo-1607081758973-b85919737e26?auto=format&fit=crop&w=1200&q=75";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export default function AuthPage({ mode }: { mode: "login" | "signup" }) {
  const [params] = useSearchParams();
  const next = params.get("next") || "/";
  const navigate = useNavigate();
  const { data: me } = useMe();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const completeLogin = (user: Awaited<ReturnType<typeof loginWithEmail>>) => {
    beginSession();
    queryClient.setQueryData(ME_KEY, user);
    toast.success(mode === "login" ? `Welcome back, ${user.name.split(" ")[0]}!` : "Account created — happy shopping!");
    navigate(next, { replace: true });
  };

  const mutation = useMutation({
    mutationFn: () =>
      mode === "login"
        ? loginWithEmail(form.email, form.password)
        : registerWithEmail({ name: form.name, email: form.email, password: form.password, phone: form.phone || null }),
    onSuccess: completeLogin,
    onError: (e) => toast.error(errorMessage(e, mode === "login" ? "Login failed" : "Sign up failed")),
  });
  const googleMutation = useMutation({
    mutationFn: loginWithGoogle,
    onSuccess: completeLogin,
    onError: (e) => toast.error(errorMessage(e, "Google sign-in failed")),
  });

  if (me) return <Navigate to={next} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate();
  };
  const isLogin = mode === "login";

  return (
    <div className="mx-auto grid min-h-[calc(100dvh-140px)] max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2 lg:px-6" data-testid={`${mode}-page`}>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="relative hidden overflow-hidden rounded-[2.2rem] bg-gradient-to-br from-brand via-pink-500 to-mango p-10 text-white lg:flex lg:flex-col lg:justify-end"
      >
        <img src={BANNER} alt="" className="absolute inset-0 size-full object-cover opacity-30 mix-blend-overlay" />
        <span className="absolute right-10 top-10 text-6xl motion-safe:animate-float">🧸</span>
        <span className="absolute right-32 top-36 text-5xl motion-safe:animate-float-slow">🍫</span>
        <span className="absolute left-12 top-16 text-5xl motion-safe:animate-float">✏️</span>
        <div className="relative">
          <h2 className="font-heading text-4xl font-extrabold leading-tight">Small needs,<br />big happiness.</h2>
          <p className="mt-3 max-w-sm text-rose-50">Stationery, toys and your favourite snacks — all in one cheerful cart, with live order tracking.</p>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-center">
        <div className="w-full max-w-md rounded-[2rem] border border-rose-100 bg-white p-7 shadow-xl shadow-rose-100/60 sm:p-9">
          <Logo />
          <h1 className="mt-6 font-heading text-2xl font-extrabold">{isLogin ? "Login to your account" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-slate-500">{isLogin ? "View your order history, reorder favourites and check out faster." : "Join thousands of happy families shopping with us."}</p>

          <Button type="button" variant="outline" data-testid="google-login-btn" disabled={googleMutation.isPending || mutation.isPending} className="mt-6 h-12 w-full rounded-full border-2 font-semibold" onClick={() => googleMutation.mutate()}>
            {googleMutation.isPending ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />} Continue with Google
          </Button>
          <div className="my-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="h-px flex-1 bg-slate-200" /> or with email <span className="h-px flex-1 bg-slate-200" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" data-testid="auth-name-input" required minLength={2} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11" placeholder="Priya Sharma" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" data-testid="auth-email-input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11" placeholder="you@example.com" />
            </div>
            {!isLogin && (
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input id="phone" data-testid="auth-phone-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11" placeholder="9876543210" />
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" data-testid="auth-password-input" required minLength={isLogin ? 1 : 6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="h-11" placeholder={isLogin ? "Your password" : "At least 6 characters"} />
            </div>
            <Button type="submit" data-testid="auth-submit-btn" disabled={mutation.isPending || googleMutation.isPending} className="h-12 w-full rounded-full text-base font-bold shadow-lg shadow-rose-200">
              {mutation.isPending ? <Loader2 className="size-5 animate-spin" /> : isLogin ? "Login" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            {isLogin ? "New to Shaashini? " : "Already have an account? "}
            <Link to={`${isLogin ? "/signup" : "/login"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} data-testid="auth-switch-link" className="font-bold text-brand hover:underline">
              {isLogin ? "Create an account" : "Login"}
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
