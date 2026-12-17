
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function ApplicationsPage() {
  const [session, setSession] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadApplications(currentSession) {
      if (!currentSession) {
        setSession(null);
        setApplications([]);
        setLoading(false);
        return;
      }

      setSession(currentSession);
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `${API_URL}/applications/my/`,
          {
            headers: {
              Authorization: `Bearer ${currentSession.access_token}`,
            },
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Unable to load your applications."
          );
        }

        if (mounted) {
          setApplications(
            Array.isArray(data) ? data : data.results || []
          );
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    async function initialize() {
      const { data } = await supabase.auth.getSession();
      if (mounted) await loadApplications(data?.session || null);
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) loadApplications(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    window.location.href = "/";
  }

  const statusColors = {
    pending: "#b7791f",
    reviewed: "#2563eb",
    accepted: "#15803d",
    rejected: "#dc2626",
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#f5f7fb",
      color: "#172554"
    }}>
      <header style={{
        background: "#071b3a",
        color: "white",
        padding: "20px 6%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px"
      }}>
        <Link href="/" style={{
          color: "white",
          textDecoration: "none",
          fontSize: "25px",
          fontWeight: "bold"
        }}>
          Alumni<span style={{ color: "#d6ad60" }}>Connect</span>
        </Link>

        <nav style={{
          display: "flex",
          gap: "20px",
          flexWrap: "wrap"
        }}>
          <Link href="/" style={{ color: "white" }}>Home</Link>
          <Link href="/jobs" style={{ color: "white" }}>Jobs</Link>
          <Link href="/dashboard" style={{ color: "white" }}>Dashboard</Link>
          <Link href="/profile" style={{ color: "white" }}>My Profile</Link>
          <button onClick={handleLogout} style={{
            background: "#d6ad60",
            color: "#071b3a",
            border: "none",
            padding: "8px 16px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold"
          }}>
            Logout
          </button>
        </nav>
      </header>

      <section style={{
        background: "#0b2850",
        color: "white",
        padding: "65px 6%"
      }}>
        <span style={{ color: "#d6ad60", fontWeight: "bold" }}>
          CAREER DEVELOPMENT
        </span>
        <h1 style={{ fontSize: "36px", margin: "12px 0" }}>
          My Applications
        </h1>
        <p style={{ color: "#dbe4f0" }}>
          Track your job applications and monitor their progress.
        </p>
      </section>

      <section style={{
        maxWidth: "1100px",
        margin: "40px auto",
        padding: "0 20px"
      }}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "25px"
        }}>
          <h2>Application History</h2>
          <strong>{applications.length} Applications</strong>
        </div>

        {!session && !loading && (
          <div style={cardStyle}>
            <p>Please log in to view your applications.</p>
            <Link href="/login">Login here →</Link>
          </div>
        )}

        {loading && <p>Loading your applications...</p>}

        {error && (
          <p style={{ color: "#dc2626" }}>{error}</p>
        )}

        {!loading && !error && session && applications.length === 0 && (
          <div style={cardStyle}>
            <h3>No applications yet</h3>
            <p>You have not applied for any jobs yet.</p>
            <Link href="/jobs">Explore available jobs →</Link>
          </div>
        )}

        {!loading && !error && applications.map((application) => {
          const status = (application.status || "pending").toLowerCase();

          return (
            <article key={application.id} style={{
              ...cardStyle,
              marginBottom: "20px"
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px"
              }}>
                <div>
                  <h3 style={{ fontSize: "21px", marginTop: 0 }}>
                    {application.job_title || `Job #${application.job}`}
                  </h3>
                  <p>
                    <strong>Application ID:</strong> {application.id}
                  </p>
                  <p>
                    <strong>Applied on:</strong>{" "}
                    {application.created_at
                      ? new Date(application.created_at).toLocaleDateString()
                      : "Date unavailable"}
                  </p>
                </div>

                <span style={{
                  alignSelf: "flex-start",
                  background: statusColors[status] || "#64748b",
                  color: "white",
                  padding: "8px 15px",
                  borderRadius: "20px",
                  fontWeight: "bold",
                  textTransform: "capitalize"
                }}>
                  {status}
                </span>
              </div>

              <div style={{
                background: "#f5f7fb",
                padding: "15px",
                borderRadius: "8px",
                marginTop: "15px"
              }}>
                <strong>Your Cover Letter</strong>
                <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                  {application.cover_letter}
                </p>
              </div>

              <Link
                href={`/jobs/${application.job}`}
                style={{
                  display: "inline-block",
                  marginTop: "15px",
                  color: "#174b91",
                  fontWeight: "bold"
                }}
              >
                View Job Details →
              </Link>
            </article>
          );
        })}
      </section>

      <footer style={{
        background: "#071b3a",
        color: "white",
        textAlign: "center",
        padding: "25px"
      }}>
        <h3>AlumniConnect</h3>
        <p>Connecting graduates. Creating opportunities.</p>
        <small>© {new Date().getFullYear()} AlumniConnect. All rights reserved.</small>
      </footer>
    </main>
  );
}

const cardStyle = {
  background: "white",
  padding: "25px",
  borderRadius: "12px",
  boxShadow: "0 3px 15px rgba(0,0,0,0.06)",
};
