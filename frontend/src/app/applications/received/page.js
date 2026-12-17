
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function ReceivedApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadApplications() {
      setLoading(true);
      setError("");

      const { data: { session } } = await supabase.auth.getSession();

      if (!active) return;

      if (!session) {
        setError("Please log in to view received applications.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/applications/received/`,
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || data.detail || "Unable to load applications."
          );
        }

        if (active) {
          setApplications(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();

    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(applicationId) {
    setUpdating((previous) => ({
      ...previous,
      [applicationId]: true,
    }));

    setError("");
    setMessage("");

    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const newStatus = selectedStatuses[applicationId];

      const response = await fetch(
        `${API_URL}/applications/${applicationId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "Unable to update application status."
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application.id === applicationId
            ? { ...application, status: data.status }
            : application
        )
      );

      setMessage(`Application #${applicationId} updated successfully.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating((previous) => ({
        ...previous,
        [applicationId]: false,
      }));
    }
  }

  const statusColors = {
    pending: "#b7791f",
    reviewed: "#2563eb",
    accepted: "#15803d",
    rejected: "#dc2626",
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Received Applications</h1>
            <p style={styles.subtitle}>
              Review applications submitted for your job opportunities.
            </p>
          </div>

          <Link href="/jobs" style={styles.backButton}>
            Back to Jobs
          </Link>
        </div>

        {error && <div style={styles.error}>{error}</div>}
        {message && <div style={styles.success}>{message}</div>}

        {loading ? (
          <p style={styles.info}>Loading applications...</p>
        ) : applications.length === 0 ? (
          <div style={styles.empty}>
            <h2>No applications received yet</h2>
            <p>
              Applications submitted for your job opportunities will appear here.
            </p>
          </div>
        ) : (
          <>
            <p style={styles.count}>
              Total applications: {applications.length}
            </p>

            <div style={styles.list}>
              {applications.map((application) => (
                <article key={application.id} style={styles.card}>
                  <div style={styles.cardHeader}>
                    <div>
                      <h2 style={styles.jobTitle}>
                        {application.job_title}
                      </h2>
                      <p style={styles.applicant}>
                        Applicant: {application.applicant_name}
                      </p>
                    </div>

                    <span
                      style={{
                        ...styles.status,
                        color:
                          statusColors[application.status] || "#333",
                      }}
                    >
                      {application.status}
                    </span>
                  </div>

                  <div style={styles.details}>
                    <p>
                      <strong>Application ID:</strong> #{application.id}
                    </p>
                    <p>
                      <strong>Submitted:</strong>{" "}
                      {new Date(application.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div style={styles.coverLetter}>
                    <strong>Cover Letter</strong>
                    <p>{application.cover_letter}</p>
                  </div>

                  <div style={styles.actions}>
                    <label
                      htmlFor={`status-${application.id}`}
                      style={styles.label}
                    >
                      Update application status:
                    </label>

                    <select
                      id={`status-${application.id}`}
                      value={
                        selectedStatuses[application.id] ??
                        application.status
                      }
                      onChange={(e) =>
                        setSelectedStatuses((previous) => ({
                          ...previous,
                          [application.id]: e.target.value,
                        }))
                      }
                      style={styles.select}
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>

                    <button
                      onClick={() => updateStatus(application.id)}
                      disabled={
                        updating[application.id] ||
                        (selectedStatuses[application.id] ??
                          application.status) === application.status
                      }
                      style={styles.updateButton}
                    >
                      {updating[application.id]
                        ? "Updating..."
                        : "Save Status"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f4f6fa",
    padding: "40px 20px",
  },
  container: {
    maxWidth: "1050px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "30px",
  },
  heading: {
    color: "#14213d",
    fontSize: "30px",
    margin: "0 0 8px",
  },
  subtitle: {
    color: "#64748b",
    margin: 0,
  },
  backButton: {
    background: "#14213d",
    color: "#fff",
    padding: "11px 18px",
    borderRadius: "7px",
    textDecoration: "none",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "14px",
    borderRadius: "8px",
    marginBottom: "18px",
  },
  success: {
    background: "#dcfce7",
    color: "#166534",
    padding: "14px",
    borderRadius: "8px",
    marginBottom: "18px",
  },
  info: {
    textAlign: "center",
    color: "#64748b",
    padding: "40px",
  },
  empty: {
    background: "#fff",
    padding: "45px 20px",
    borderRadius: "12px",
    textAlign: "center",
    color: "#64748b",
  },
  count: {
    color: "#475569",
    fontWeight: "bold",
    marginBottom: "18px",
  },
  list: {
    display: "grid",
    gap: "20px",
  },
  card: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.05)",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    flexWrap: "wrap",
  },
  jobTitle: {
    color: "#14213d",
    fontSize: "21px",
    margin: "0 0 8px",
  },
  applicant: {
    color: "#475569",
    margin: 0,
  },
  status: {
    fontWeight: "bold",
    textTransform: "capitalize",
  },
  details: {
    color: "#64748b",
    fontSize: "14px",
    marginTop: "15px",
  },
  coverLetter: {
    background: "#f8fafc",
    padding: "16px",
    borderRadius: "8px",
    marginTop: "18px",
    color: "#334155",
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
  },
  actions: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "20px",
  },
  label: {
    color: "#334155",
    fontWeight: "bold",
  },
  select: {
    padding: "10px",
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    background: "#fff",
  },
  updateButton: {
    background: "#d4a017",
    color: "#14213d",
    border: "none",
    padding: "11px 18px",
    borderRadius: "6px",
    fontWeight: "bold",
    cursor: "pointer",
  },
};
