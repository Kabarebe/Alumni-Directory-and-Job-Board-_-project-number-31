
"use client";

import { useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./page.module.css";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [gradYear, setGradYear] = useState("");
  const [employer, setEmployer] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
        data: {
          full_name: name,
          grad_year: Number(gradYear),
          employer: employer,
        },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(
      "Registration successful! Please check your email to confirm your account before logging in."
    );
  }

  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <h1>Create Account</h1>
        <p>Join the AlumniConnect community.</p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Graduation Year</label>
          <input
            type="number"
            placeholder="Example: 2025"
            value={gradYear}
            onChange={(e) => setGradYear(e.target.value)}
            min="1950"
            max="2100"
            required
          />

          <label>Current Employer</label>
          <input
            type="text"
            placeholder="Enter your employer"
            value={employer}
            onChange={(e) => setEmployer(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password (at least 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <p className={styles.error}>{error}</p>}
          {success && <p className={styles.success}>{success}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <p className={styles.bottomText}>
          Already have an account?{" "}
          <Link href="/login">Login here</Link>
        </p>

        <Link href="/" className={styles.homeLink}>
          Back to Home
        </Link>
      </div>
    </main>
  );
}
