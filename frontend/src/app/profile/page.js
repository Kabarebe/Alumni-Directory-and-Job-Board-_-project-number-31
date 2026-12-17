
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    grad_year: "",
    employer: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setError("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const session = sessionData.session;

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/profile/me/`, {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      if (response.status === 404) {
        throw new Error(
          "No alumni profile was found for this account. Please contact the administrator."
        );
      }

      if (!response.ok) {
        throw new Error("Unable to load your profile. Please try again.");
      }

      const data = await response.json();

      setProfile(data);
      setFormData({
        name: data.name || "",
        grad_year: data.grad_year || "",
        employer: data.employer || "",
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const session = sessionData.session;

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(`${API_URL}/profile/me/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          grad_year: Number(formData.grad_year),
          employer: formData.employer.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const detail =
          data.detail ||
          data.name?.[0] ||
          data.grad_year?.[0] ||
          data.employer?.[0] ||
          "Unable to update your profile.";

        throw new Error(detail);
      }

      setProfile(data);
      setFormData({
        name: data.name || "",
        grad_year: data.grad_year || "",
        employer: data.employer || "",
      });

      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      setError(err.message || "Unable to save your changes.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>
          Loading your profile...
        </div>
      </main>
    );
  }

  if (error && !profile) {
    return (
      <main className={styles.page}>
        <div className={styles.errorCard}>
          <h2>Profile unavailable</h2>
          <p>{error}</p>

          <Link href="/" className={styles.backButton}>
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  if (!profile) return null;

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          Alumni<span>Connect</span>
        </Link>

        <Link href="/" className={styles.homeLink}>
          ← Back to Home
        </Link>
      </header>

      <section className={styles.container}>
        <div className={styles.heading}>
          <p className={styles.eyebrow}>MY ACCOUNT</p>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and keep your alumni
            profile up to date.
          </p>
        </div>

        <div className={styles.profileCard}>
          <div className={styles.profileTop}>
            <div className={styles.avatar}>
              {profile.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <h2>{profile.name}</h2>
              <p>Alumni Member</p>
            </div>

            <span
              className={`${styles.status} ${
                profile.verified
                  ? styles.verified
                  : styles.pending
              }`}
            >
              {profile.verified ? "Verified" : "Pending Verification"}
            </span>
          </div>

          <div className={styles.divider}></div>

          <form onSubmit={handleSubmit}>
            <h3>Personal Information</h3>

            <div className={styles.formGroup}>
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                maxLength={255}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="grad_year">Graduation Year</label>
              <input
                id="grad_year"
                name="grad_year"
                type="number"
                value={formData.grad_year}
                onChange={handleChange}
                placeholder="e.g. 2025"
                min="1950"
                max="2100"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="employer">Current Employer</label>
              <input
                id="employer"
                name="employer"
                type="text"
                value={formData.employer}
                onChange={handleChange}
                placeholder="Enter your employer"
                required
                maxLength={255}
              />
            </div>

            {message && (
              <div className={styles.successMessage}>
                {message}
              </div>
            )}

            {error && (
              <div className={styles.errorMessage}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className={styles.saveButton}
              disabled={saving}
            >
              {saving ? "Saving Changes..." : "Save Changes"}
            </button>
          </form>

          <p className={styles.protectedNote}>
            Your verification status is managed by the administrator
            and cannot be changed here.
          </p>
        </div>
      </section>

      <footer className={styles.footer}>
        © 2026 AlumniConnect. All rights reserved.
      </footer>
    </main>
  );
}
