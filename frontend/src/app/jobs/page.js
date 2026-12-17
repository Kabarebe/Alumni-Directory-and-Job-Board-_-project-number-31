
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

function getTodayDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatDate(dateString) {
  if (!dateString) return "Not specified";

  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (mounted) {
        if (error) {
          console.error("Session error:", error.message);
        }

        setSession(data?.session || null);
        setAuthChecked(true);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthChecked(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load available jobs
  useEffect(() => {
    async function loadJobs() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/jobs/`, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load job opportunities.");
        }

        const data = await response.json();
        setJobs(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    window.location.href = "/";
  }

  // Search jobs
  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase();
    const title = (job.title || "").toLowerCase();
    const company = (job.company || "").toLowerCase();

    return (
      title.includes(searchText) ||
      company.includes(searchText)
    );
  });

  return (
    <main className={styles.container}>

      {/* HEADER */}
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Alumni<span>Connect</span>
        </Link>

        <nav className={styles.navLinks}>
          <Link href="/">Home</Link>
          <Link href="/#alumni">Alumni Directory</Link>
          <Link href="/jobs">Jobs</Link>

          {session && (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/profile">My Profile</Link>
            </>
          )}
        </nav>

        <div>
          {authChecked &&
            (session ? (
              <button
                type="button"
                onClick={handleLogout}
                className={styles.registerButton}
                style={{
                  border: "none",
                  cursor: "pointer",
                  font: "inherit",
                }}
              >
                Logout
              </button>
            ) : (
              <>
                <Link href="/login" className={styles.loginButton}>
                  Login
                </Link>

                <Link href="/register" className={styles.registerButton}>
                  Join Network
                </Link>
              </>
            ))}
        </div>
      </header>

      {/* HERO */}
      <section className={styles.hero}>
        <span>CAREER OPPORTUNITIES</span>

        <h1>Discover Your Next Opportunity.</h1>

        <p>
          Explore career opportunities shared by fellow alumni
          and take the next step in your professional journey.
        </p>

        {authChecked && session && (
          <Link
            href="/jobs/create"
            className={styles.registerButton}
            style={{
              display: "inline-block",
              marginTop: "22px",
              padding: "14px 25px",
              fontWeight: "bold",
              textDecoration: "none",
            }}
          >
            + Post a Job
          </Link>
        )}
      </section>

      {/* JOB LISTINGS */}
      <section className={styles.jobsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span>EXPLORE OPPORTUNITIES</span>

            <h2>Available Jobs</h2>

            <p>
              Find opportunities and connect with employers.
            </p>
          </div>

          <strong>{jobs.length} Jobs</strong>
        </div>

        {/* SEARCH */}
        <input
          className={styles.search}
          type="text"
          placeholder="Search by job title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {loading && <p>Loading jobs...</p>}

        {error && (
          <p className={styles.error}>{error}</p>
        )}

        {!loading && !error && filteredJobs.length === 0 && (
          <p>
            No job opportunities found. Try another search.
          </p>
        )}

        {/* JOB CARDS */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className={styles.grid}>
            {filteredJobs.map((job) => {
              const expired =
                job.application_deadline &&
                job.application_deadline < getTodayDate();

              return (
                <article className={styles.card} key={job.id}>
                  <div className={styles.jobIcon}>↗</div>

                  <span className={styles.jobLabel}>
                    CAREER OPPORTUNITY
                  </span>

                  <h3>{job.title}</h3>

                  <p>
                    <strong>Company:</strong> {job.company}
                  </p>

                  <p className={styles.date}>
                    Posted:{" "}
                    {job.created_at
                      ? new Date(job.created_at).toLocaleDateString()
                      : "Date unavailable"}
                  </p>

                  <p style={{ marginTop: "12px" }}>
                    <strong>Application Deadline:</strong>
                    <br />
                    {formatDate(job.application_deadline)}
                  </p>

                  <p
                    style={{
                      display: "inline-block",
                      marginTop: "12px",
                      padding: "6px 12px",
                      borderRadius: "20px",
                      fontSize: "13px",
                      fontWeight: "bold",
                      color: expired ? "#991b1b" : "#166534",
                      background: expired ? "#fee2e2" : "#dcfce7",
                    }}
                  >
                    {expired ? "APPLICATIONS CLOSED" : "APPLICATIONS OPEN"}
                  </p>

                  <div>
                    <Link
                      href={`/jobs/${job.id}`}
                      className={styles.registerButton}
                      style={{
                        display: "inline-block",
                        marginTop: "15px",
                      }}
                    >
                      View Details →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* CALL TO ACTION */}
      <section className={styles.hero}>
        <span>ALUMNICONNECT COMMUNITY</span>

        <h1>Grow Your Professional Network.</h1>

        <p>
          Stay connected with fellow graduates and discover
          new career opportunities.
        </p>

        {session ? (
          <Link href="/dashboard">
            Return to Your Dashboard →
          </Link>
        ) : (
          <Link href="/register">
            Join the Alumni Network →
          </Link>
        )}
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <h3>AlumniConnect</h3>

        <p>
          Connecting graduates. Creating opportunities.
        </p>

        <div>
          <Link href="/">Home</Link>
          <Link href="/jobs">Jobs</Link>

          {session ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/profile">My Profile</Link>
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register">Register</Link>
            </>
          )}
        </div>

        <small>
          © {new Date().getFullYear()} AlumniConnect.
          All rights reserved.
        </small>
      </footer>

    </main>
  );
}
