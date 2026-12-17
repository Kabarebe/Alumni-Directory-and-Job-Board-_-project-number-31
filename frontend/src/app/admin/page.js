
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function AdminDashboard() {
  const router = useRouter();

  const [alumni, setAlumni] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.replace("/login");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();

        if (profileError || profile?.role !== "admin") {
          router.replace("/");
          return;
        }

        const [alumniResponse, jobsResponse] = await Promise.all([
          fetch(`${API_URL}/admin/alumni/`, {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }),
          fetch(`${API_URL}/jobs/`),
        ]);

        if (!alumniResponse.ok || !jobsResponse.ok) {
          throw new Error("Could not load dashboard information.");
        }

        const alumniData = await alumniResponse.json();
        const jobsData = await jobsResponse.json();

        setAlumni(alumniData);
        setJobs(jobsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  const verifiedCount = alumni.filter(
    (person) => person.verified
  ).length;

  const pendingCount = alumni.length - verifiedCount;

  return (
    <main className={styles.container}>
      <nav className={styles.navbar}>
        <Link href="/" className={styles.logo}>
          AlumniConnect Admin
        </Link>

        <button onClick={handleLogout} className={styles.logout}>
          Logout
        </button>
      </nav>

      <section className={styles.header}>
        <h1>Admin Dashboard</h1>
        <p>Manage alumni accounts and job opportunities.</p>
      </section>

      <section className={styles.content}>
        {loading && <p>Loading admin dashboard...</p>}

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && (
          <>
            <div className={styles.stats}>
              <div className={styles.statCard}>
                <h3>Total Alumni</h3>
                <p>{alumni.length}</p>
              </div>

              <div className={styles.statCard}>
                <h3>Verified Alumni</h3>
                <p>{verifiedCount}</p>
              </div>

              <div className={styles.statCard}>
                <h3>Pending Verification</h3>
                <p>{pendingCount}</p>
              </div>

              <div className={styles.statCard}>
                <h3>Total Jobs</h3>
                <p>{jobs.length}</p>
              </div>
            </div>

            <div className={styles.management}>
              <h2>Management</h2>

              <div className={styles.managementGrid}>
                <Link
                  href="/admin/alumni"
                  className={styles.managementCard}
                >
                  <h3>Manage Alumni</h3>
                  <p>View alumni and verify their accounts.</p>
                </Link>

                <Link
                  href="/admin/jobs"
                  className={styles.managementCard}
                >
                  <h3>Manage Jobs</h3>
                  <p>View and manage posted job opportunities.</p>
                </Link>

                <Link
                  href="/"
                  className={styles.managementCard}
                >
                  <h3>View Website</h3>
                  <p>Visit the public AlumniConnect website.</p>
                </Link>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
