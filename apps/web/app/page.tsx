"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./auth.module.css";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function Home() {
  const router = useRouter();
  const { data, isPending, error } = authClient.useSession();
  const [message, setMessage] = useState("");
  async function signOut() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      router.replace("/login");
    } catch {
      setMessage("Could not sign out. Please try again.");
    }
  }
  return (
    <main className={styles.main}>
      <h1>Account</h1>
      {isPending ? (
        <p>Loading account…</p>
      ) : data ? (
        <>
          <p>Signed in as {data.user.email}</p>
          <button onClick={signOut}>Sign out</button>
        </>
      ) : (
        <>
          {error && <p role="status">Could not load your account.</p>}
          <Link href="/login">Sign in</Link>
          <Link href="/signup">Create an account</Link>
        </>
      )}
      <p role="status">{message}</p>
    </main>
  );
}
