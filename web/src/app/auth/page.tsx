"use client";

import { useState } from "react";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const { supabase } = await import("@/lib/supabaseClient");
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMsg("Account created. You can sign in now.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setMsg("Signed in.");
      }
    } catch (err: any) {
      setMsg(err.message || "Authentication failed");
    }
  };

  return (
    <div className="max-w-sm mx-auto p-6">
      <div className="text-2xl font-semibold mb-4">{mode === "signin" ? "Sign in" : "Sign up"}</div>
      <form onSubmit={onSubmit} className="space-y-3">
        <input
          type="email"
          className="w-full border rounded px-3 py-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          className="w-full border rounded px-3 py-2"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button className="w-full rounded bg-neutral-900 text-white py-2">
          {mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>
      <div className="text-sm mt-3">
        {mode === "signin" ? (
          <button className="underline" onClick={() => setMode("signup")}>Create an account</button>
        ) : (
          <button className="underline" onClick={() => setMode("signin")}>Have an account? Sign in</button>
        )}
      </div>
      {msg && <div className="text-sm text-neutral-700 mt-3">{msg}</div>}
    </div>
  );
}


