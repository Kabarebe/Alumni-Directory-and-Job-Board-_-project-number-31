
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function AdminAlumniPage() {
  const router = useRouter();

  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadAlumni() {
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

    const response = await fetch(`${API_URL}/admin/alumni/`, {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Could not load alumni records.");
    }

    const data = await response.json();
    setAlumni(data);
  }

  useEffect(() => {
    async function initialize() {
      try {
        await loadAlumni();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, [router]);

  async function handleVerification(person) {
    setUpdatingId(person.id);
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
        `${API_URL}/admin/alumni/${person.id}/verify/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            verified: !person.verified,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Could not update alumni verification.");
      }

      const updatedPerson = await response.json();

      setAlumni((current) =>
        current.map((item) =>
          item.id === person.id ? updatedPerson : item
        )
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
        <h1>Alumni Management</h1>
        <p>Review alumni records and manage account verification.</p>
      </section>

      <section className={styles.content}>
        <h2>Registered Alumni ({alumni.length})</h2>

        {loading && <p>Loading alumni records...</p>}

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && alumni.length === 0 && (
          <p>No alumni records found.</p>
        )}

        {!loading && alumni.length > 0 && (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Graduation Year</th>
                  <th>Employer</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {alumni.map((person) => (
                  <tr key={person.id}>
                    <td>{person.name}</td>
                    <td>{person.grad_year}</td>
                    <td>{person.employer}</td>
                    <td>
                      <span
                        className={
                          person.verified
                            ? styles.verified
                            : styles.pending
                        }
                      >
                        {person.verified ? "Verified" : "Pending"}
                      </span>
                    </td>
                    <td>
                      <button
                        className={
                          person.verified
                            ? styles.unverifyButton
                            : styles.verifyButton
                        }
                        onClick={() => handleVerification(person)}
                        disabled={updatingId === person.id}
                      >
                        {updatingId === person.id
                          ? "Updating..."
                          : person.verified
                            ? "Unverify"
                            : "Verify"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
