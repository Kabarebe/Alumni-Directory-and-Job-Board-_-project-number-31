
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function AdminJobsPage() {
  const router = useRouter();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    async function loadJobs() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.replace("/login");
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();

        if (profile?.role !== "admin") {
          router.replace("/");
          return;
        }

        const response = await fetch(`${API_URL}/jobs/`);

        if (!response.ok) {
          throw new Error("Could not load jobs.");
        }

        const data = await response.json();
        setJobs(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, [router]);

  async function handleDelete(jobId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job?"
    );

    if (!confirmed) return;

    setUpdatingId(jobId);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/jobs/${jobId}/manage/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Could not delete this job. Please check your permissions."
        );
      }

      setJobs((current) =>
        current.filter((job) => job.id !== jobId)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return (
    <main className={styles.container}>
      <nav className={styles.navbar}>
        <Link href="/admin" className={styles.logo}>
          AlumniConnect Admin
        </Link>

        <div className={styles.navLinks}>
          <Link href="/admin">Dashboard</Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <section className={styles.header}>
        <h1>Jobs Management</h1>
        <p>View and manage job opportunities posted by alumni.</p>
      </section>

      <section className={styles.content}>
        <h2>Job Opportunities ({jobs.length})</h2>

        {loading && <p>Loading jobs...</p>}

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && jobs.length === 0 && (
          <p>No job opportunities found.</p>
        )}

        {!loading && jobs.length > 0 && (
          <div className={styles.grid}>
            {jobs.map((job) => (
              <article className={styles.card} key={job.id}>
                <h3>{job.title}</h3>

                <p>
                  <strong>Company:</strong> {job.company}
                </p>

                <p className={styles.date}>
                  Posted: {new Date(job.created_at).toLocaleDateString()}
                </p>

                <button
                  onClick={() => handleDelete(job.id)}
                  disabled={updatingId === job.id}
                >
                  {updatingId === job.id ? "Deleting..." : "Delete Job"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
