"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useState, type FormEvent } from "react";
import { AccountPanel } from "@/app/components/account-panel";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const signup = mode === "signup";
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [verifyEmail, setVerifyEmail] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email")).trim();
    const password = String(data.get("password"));
    setPending(true);
    setMessage("");
    setVerifyEmail("");
    try {
      const result = signup
        ? await authClient.signUp.email({
            name: String(data.get("name")).trim(),
            email,
            password,
            callbackURL: "/",
          })
        : await authClient.signIn.email({ email, password, callbackURL: "/" });
      if (result.error) {
        if (result.error.code === "EMAIL_NOT_VERIFIED") setVerifyEmail(email);
        setMessage(
          result.error.message || "Authentication failed. Please try again.",
        );
      } else if (signup) {
        setVerifyEmail(email);
        setMessage("Check your inbox for a verification link.");
      } else {
        router.replace("/");
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    setPending(true);
    try {
      const { error } = await authClient.sendVerificationEmail({
        email: verifyEmail,
        callbackURL: "/",
      });
      setMessage(
        error
          ? "Could not request a verification link. Please try again later."
          : "Check your inbox for a verification link.",
      );
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AccountPanel title={signup ? "Create an account" : "Sign in"}>
      <form onSubmit={submit}>
        {signup && (
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? 8 : undefined}
            required
          />
        </label>
        <button disabled={pending}>
          {signup ? "Create account" : "Sign in"}
        </button>
      </form>
      <p role="status">{message}</p>
      {verifyEmail && (
        <button disabled={pending} onClick={resend}>
          Resend verification email
        </button>
      )}
      <Link href={signup ? "/login" : "/signup"}>
        {signup ? "Already have an account? Sign in" : "Create an account"}
      </Link>
    </AccountPanel>
  );
}
