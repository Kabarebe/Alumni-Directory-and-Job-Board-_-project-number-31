
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import styles from "../page.module.css";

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

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [session, setSession] = useState(null);
  const [canManage, setCanManage] = useState(false);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [saving, setSaving] = useState(false);

  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applicationMessage, setApplicationMessage] = useState("");
  const [applicationError, setApplicationError] = useState("");

  const deadlinePassed =
    job?.application_deadline &&
    job.application_deadline < getTodayDate();

  // Check login session
  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data } = await supabase.auth.getSession();

      if (mounted) {
        setSession(data?.session || null);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load job details
  useEffect(() => {
    if (!id) return;

    async function loadJob() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/jobs/${id}/`, {
          cache: "no-store",
        });

        if (response.status === 404) {
          throw new Error("This job opportunity could not be found.");
        }

        if (!response.ok) {
          throw new Error("Unable to load job details.");
        }

        const data = await response.json();

        setJob(data);
        setTitle(data.title);
        setCompany(data.company);
        setApplicationDeadline(data.application_deadline || "");
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    loadJob();
  }, [id]);

  // Check whether the logged-in user owns this job or is an admin
  useEffect(() => {
    let active = true;

    async function checkManagementAccess() {
      setCanManage(false);

      if (!session || !job) return;

      const token = session.access_token;
      let isOwner = false;
      let isAdmin = false;

      try {
        const profileResponse = await fetch(`${API_URL}/profile/me/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (profileResponse.ok) {
          const profile = await profileResponse.json();
          isOwner = Number(profile.id) === Number(job.posted_by);
        }
      } catch (err) {
        console.error("Could not check job ownership:", err);
      }

      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .maybeSingle();

        isAdmin =
          profile?.role?.toLowerCase() === "admin" ||
          session.user.app_metadata?.role?.toLowerCase() === "admin" ||
          session.user.user_metadata?.role?.toLowerCase() === "admin";
      } catch (err) {
        console.error("Could not check administrator role:", err);
      }

      if (active) {
        setCanManage(isOwner || isAdmin);
      }
    }

    checkManagementAccess();

    return () => {
      active = false;
    };
  }, [session, job]);

  // Submit job application
  async function handleApply(event) {
    event.preventDefault();

    setApplicationMessage("");
    setApplicationError("");

    if (!session) {
      setApplicationError("Please log in before applying.");
      return;
    }

    if (deadlinePassed) {
      setApplicationError(
        "The application deadline has passed. Applications are closed."
      );
      return;
    }

    if (!coverLetter.trim()) {
      setApplicationError("Please enter your cover letter.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/jobs/${id}/apply/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          cover_letter: coverLetter.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          data.cover_letter?.[0] ||
          "Unable to submit your application."
        );
      }

      setApplicationMessage(
        "Your application has been submitted successfully!"
      );

      setCoverLetter("");
    } catch (err) {
      setApplicationError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Update job
  async function handleSave() {
    if (!title.trim() || !company.trim()) {
      alert("Please enter both the job title and company.");
      return;
    }

    if (!applicationDeadline) {
      alert("Please select an application deadline.");
      return;
    }

    if (applicationDeadline < getTodayDate()) {
      alert("Application deadline cannot be in the past.");
      return;
    }

    if (!session) {
      alert("Please log in first.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/jobs/${id}/manage/`, {
        method: "PATCH",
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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.error ||
          data.application_deadline?.[0] ||
          "Unable to update this job."
        );
      }

      setJob(data);
      setTitle(data.title);
      setCompany(data.company);
      setApplicationDeadline(data.application_deadline || "");
      setEditing(false);

      alert("Job updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Delete job
  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this job opportunity? This action cannot be undone."
    );

    if (!confirmed) return;

    if (!session) {
      alert("Please log in first.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/jobs/${id}/manage/`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        let message = "Unable to delete this job.";

        try {
          const data = await response.json();
          message = data.detail || data.error || message;
        } catch {
          // Keep default error message.
        }

        throw new Error(message);
      }

      alert("Job deleted successfully!");
      router.push("/jobs");
    } catch (err) {
      alert(err.message);
    }
  }

  // Logout
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    window.location.href = "/";
  }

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
          {session ? (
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
          )}
        </div>
      </header>

      {/* JOB DETAILS */}
      <section className={styles.jobsSection}>
        <Link href="/jobs">← Back to Job Board</Link>

        {loading && (
          <p style={{ marginTop: "30px" }}>
            Loading job details...
          </p>
        )}

        {error && (
          <p className={styles.error} style={{ marginTop: "30px" }}>
            {error}
          </p>
        )}

        {!loading && !error && job && (
          <article
            className={styles.card}
            style={{ marginTop: "30px", padding: "35px" }}
          >
            <div className={styles.jobIcon}>↗</div>

            <span className={styles.jobLabel}>
              CAREER OPPORTUNITY
            </span>

            {/* EDIT JOB FORM */}
            {editing ? (
              <div style={{ marginTop: "20px" }}>
                <label>
                  <strong>Job Title</strong>
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px",
                    marginTop: "8px",
                    marginBottom: "20px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />

                <label>
                  <strong>Company</strong>
                </label>

                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px",
                    marginTop: "8px",
                    marginBottom: "20px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                  }}
                />

                <label>
                  <strong>Application Deadline</strong>
                </label>

                <input
                  type="date"
                  value={applicationDeadline}
                  min={getTodayDate()}
                  onChange={(e) =>
                    setApplicationDeadline(e.target.value)
                  }
                  required
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "12px",
                    marginTop: "8px",
                    marginBottom: "20px",
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    font: "inherit",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginTop: "20px",
                  }}
                >
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className={styles.registerButton}
                    style={{
                      border: "none",
                      cursor: "pointer",
                      font: "inherit",
                    }}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTitle(job.title);
                      setCompany(job.company);
                      setApplicationDeadline(
                        job.application_deadline || ""
                      );
                      setEditing(false);
                    }}
                    className={styles.loginButton}
                    style={{
                      cursor: "pointer",
                      font: "inherit",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 style={{ marginTop: "15px" }}>
                  {job.title}
                </h1>

                <p style={{ marginTop: "20px" }}>
                  <strong>Company:</strong> {job.company}
                </p>

                <p style={{ marginTop: "15px" }}>
                  <strong>Posted by:</strong>{" "}
                  {job.posted_by_name ||
                    `Alumni member #${job.posted_by}`}
                </p>

                <p style={{ marginTop: "15px" }}>
                  <strong>Date posted:</strong>{" "}
                  {job.created_at
                    ? new Date(job.created_at).toLocaleDateString()
                    : "Date unavailable"}
                </p>

                <div
                  style={{
                    marginTop: "20px",
                    padding: "16px",
                    borderRadius: "10px",
                    background: deadlinePassed ? "#fef2f2" : "#f0fdf4",
                    border: deadlinePassed
                      ? "1px solid #fecaca"
                      : "1px solid #bbf7d0",
                  }}
                >
                  <p style={{ marginBottom: "8px" }}>
                    <strong>Application Deadline:</strong>{" "}
                    {formatDate(job.application_deadline)}
                  </p>

                  <p
                    style={{
                      fontWeight: "bold",
                      color: deadlinePassed ? "#b91c1c" : "#15803d",
                    }}
                  >
                    {deadlinePassed
                      ? "APPLICATIONS CLOSED"
                      : "APPLICATIONS OPEN"}
                  </p>
                </div>

                {/* JOB OWNER AND ADMIN CONTROLS */}
                {canManage && (
                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      flexWrap: "wrap",
                      marginTop: "30px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className={styles.registerButton}
                      style={{
                        border: "none",
                        cursor: "pointer",
                        font: "inherit",
                      }}
                    >
                      Edit Job
                    </button>

                    <button
                      type="button"
                      onClick={handleDelete}
                      style={{
                        background: "#dc2626",
                        color: "white",
                        border: "none",
                        padding: "12px 20px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        font: "inherit",
                      }}
                    >
                      Delete Job
                    </button>
                  </div>
                )}
              </>
            )}

            {/* JOB APPLICATION FORM */}
            {!editing && (
              <div
                style={{
                  marginTop: "40px",
                  paddingTop: "25px",
                  borderTop: "1px solid #ddd",
                }}
              >
                <h2 style={{ marginBottom: "12px" }}>
                  Apply for this Job
                </h2>

                {deadlinePassed ? (
                  <div
                    style={{
                      padding: "16px",
                      background: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: "8px",
                      color: "#b91c1c",
                    }}
                  >
                    <strong>Applications are closed.</strong>
                    <p style={{ marginTop: "8px" }}>
                      The application deadline for this opportunity has passed.
                      You can no longer submit an application.
                    </p>
                  </div>
                ) : (
                  <>
                    <p style={{ marginBottom: "20px" }}>
                      Interested in this opportunity? Send your application
                      with a cover letter.
                    </p>

                    {!session ? (
                      <div>
                        <p style={{ marginBottom: "15px" }}>
                          Please log in to apply for this opportunity.
                        </p>

                        <Link
                          href="/login"
                          className={styles.registerButton}
                        >
                          Login to Apply
                        </Link>
                      </div>
                    ) : (
                      <form onSubmit={handleApply}>
                        <label htmlFor="coverLetter">
                          <strong>Your Cover Letter</strong>
                        </label>

                        <textarea
                          id="coverLetter"
                          value={coverLetter}
                          onChange={(e) =>
                            setCoverLetter(e.target.value)
                          }
                          placeholder="Explain why you are interested in this job and why you are suitable for it..."
                          rows={7}
                          required
                          style={{
                            display: "block",
                            width: "100%",
                            padding: "14px",
                            marginTop: "10px",
                            marginBottom: "18px",
                            border: "1px solid #ccc",
                            borderRadius: "8px",
                            font: "inherit",
                            resize: "vertical",
                          }}
                        />

                        {applicationMessage && (
                          <p
                            style={{
                              color: "#15803d",
                              marginBottom: "15px",
                              fontWeight: "bold",
                            }}
                          >
                            {applicationMessage}
                          </p>
                        )}

                        {applicationError && (
                          <p
                            className={styles.error}
                            style={{ marginBottom: "15px" }}
                          >
                            {applicationError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={submitting || deadlinePassed}
                          className={styles.registerButton}
                          style={{
                            border: "none",
                            cursor: submitting
                              ? "not-allowed"
                              : "pointer",
                            font: "inherit",
                            opacity: submitting ? 0.7 : 1,
                          }}
                        >
                          {submitting
                            ? "Submitting..."
                            : "Submit Application"}
                        </button>
                      </form>
                    )}
                  </>
                )}
              </div>
            )}

            <div style={{ marginTop: "30px" }}>
              <Link href="/jobs" className={styles.registerButton}>
                Explore More Jobs
              </Link>
            </div>
          </article>
        )}
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <h3>AlumniConnect</h3>

        <p>Connecting graduates. Creating opportunities.</p>

        <div>
          <Link href="/">Home</Link>
          <Link href="/jobs">Jobs</Link>
          <Link href="/dashboard">Dashboard</Link>
        </div>

        <small>
          © {new Date().getFullYear()} AlumniConnect. All rights reserved.
        </small>
      </footer>
    </main>
  );
}
