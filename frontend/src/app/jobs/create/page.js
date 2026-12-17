
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import styles from "../page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function CreateJobPage() {
  const router = useRouter();

  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const today = new Date();
  const minimumDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (mounted) {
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

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setMessageType("");

    if (!session) {
      setMessage("Please log in before posting a job.");
      setMessageType("error");
      return;
    }

    if (!title.trim() || !company.trim() || !applicationDeadline) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    if (applicationDeadline < minimumDate) {
      setMessage("Application deadline cannot be in the past.");
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/jobs/create/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          company: company.trim(),
          application_deadline: applicationDeadline,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorMessage =
          data.detail ||
          data.non_field_errors?.[0] ||
          data.application_deadline?.[0] ||
          data.title?.[0] ||
          data.company?.[0] ||
          data.error ||
          "Unable to post this job.";

        throw new Error(errorMessage);
      }

      setMessage("Job posted successfully! Redirecting to the Job Board...");
      setMessageType("success");

      setTimeout(() => {
        router.push("/jobs");
        router.refresh();
      }, 1500);
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      setMessageType("error");
      return;
    }

    router.push("/login");
  }

  if (!authChecked) {
    return <main className={styles.container}>Checking your account...</main>;
  }

  if (!session) {
    return (
      <main className={styles.container}>
        <header className={styles.header}>
          <Link href="/" className={styles.logo}>
            Alumni<span>Connect</span>
          </Link>
        </header>

        <section className={styles.jobsSection}>
          <h2>Login Required</h2>
          <p>Please log in to your AlumniConnect account before posting a job.</p>
          <Link href="/login" className={styles.registerButton}>
            Login to Continue
          </Link>
          <p><Link href="/jobs">← Back to Jobs</Link></p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <Link href="/" className={styles.logo}>
          Alumni<span>Connect</span>
        </Link>

        <nav className={styles.navLinks}>
          <Link href="/">Home</Link>
          <Link href="/jobs">Jobs</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/profile">My Profile</Link>
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className={styles.registerButton}
          style={{ border: "none", cursor: "pointer", font: "inherit" }}
        >
          Logout
        </button>
      </header>

      <section className={styles.hero}>
        <span>ALUMNICONNECT COMMUNITY</span>
        <h1>Share a Job Opportunity.</h1>
        <p>
          Help fellow alumni discover new career opportunities
          by sharing a job opening.
        </p>
      </section>

      <section className={styles.jobsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span>CREATE OPPORTUNITY</span>
            <h2>Post a Job</h2>
            <p>Complete the details below to publish a job opportunity.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="title">Job Title</label>
            <input
              id="title"
              className={styles.search}
              type="text"
              placeholder="e.g. Software Developer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={loading}
              style={{ width: "100%", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="company">Company Name</label>
            <input
              id="company"
              className={styles.search}
              type="text"
              placeholder="e.g. BK Group"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              disabled={loading}
              style={{ width: "100%", marginTop: "8px" }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label htmlFor="applicationDeadline">
              Application Deadline
            </label>
            <input
              id="applicationDeadline"
              className={styles.search}
              type="date"
              value={applicationDeadline}
              min={minimumDate}
              onChange={(e) => setApplicationDeadline(e.target.value)}
              required
              disabled={loading}
              style={{ width: "100%", marginTop: "8px" }}
            />
            <small style={{ display: "block", marginTop: "8px" }}>
              Select the last date applicants can submit their applications.
            </small>
          </div>

          {message && (
            <p
              role="alert"
              style={{
                padding: "12px",
                borderRadius: "8px",
                color: messageType === "success" ? "#166534" : "#b91c1c",
                background:
                  messageType === "success" ? "#dcfce7" : "#fee2e2",
                marginBottom: "20px",
              }}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className={styles.registerButton}
            disabled={loading}
            style={{
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              font: "inherit",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Publishing..." : "Publish Job"}
          </button>

          <p style={{ marginTop: "20px" }}>
            <Link href="/jobs">← Back to Job Board</Link>
          </p>
        </form>

        <p style={{ marginTop: "25px", fontSize: "14px" }}>
          <strong>Note:</strong> Only verified alumni are permitted to
          publish job opportunities.
        </p>
      </section>
    </main>
  );
}
