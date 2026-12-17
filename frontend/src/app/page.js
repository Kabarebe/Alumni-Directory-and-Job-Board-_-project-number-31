
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import styles from "./page.module.css";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function Home() {
  const [alumni, setAlumni] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [showAll, setShowAll] = useState(false);

  // Authentication state
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Check whether a user is logged in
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

  // Load alumni and job information
  useEffect(() => {
    async function loadData() {
      try {
        const [alumniResponse, jobsResponse] = await Promise.all([
          fetch(`${API_URL}/alumni/`),
          fetch(`${API_URL}/jobs/`),
        ]);

        if (!alumniResponse.ok || !jobsResponse.ok) {
          throw new Error("Unable to load website information.");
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

    loadData();
  }, []);

  // Log out the current user
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    window.location.href = "/";
  }

  // Display alumni
  const displayedAlumni = alumni;

  // Get available graduation years
  const years = [
    ...new Set(displayedAlumni.map((person) => person.grad_year)),
  ].sort((a, b) => b - a);

  // Search and graduation-year filtering
  const filteredAlumni = displayedAlumni.filter((person) => {
    const name = (person.name || "").toLowerCase();
    const employer = (person.employer || "").toLowerCase();

    const matchesSearch =
      name.includes(search.toLowerCase()) ||
      employer.includes(search.toLowerCase());

    const matchesYear =
      year === "" || String(person.grad_year) === year;

    return matchesSearch && matchesYear;
  });

  // Initially show 5 alumni; show all when the button is clicked
  const visibleAlumni = showAll
    ? filteredAlumni
    : filteredAlumni.slice(0, 5);

  function handleSearch(value) {
    setSearch(value);
    setShowAll(false);
  }

  function handleYearChange(value) {
    setYear(value);
    setShowAll(false);
  }

  return (
    <main className={styles.page}>
      {/* HEADER */}
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <span className={styles.brandIcon}>A</span>
          <span>
            Alumni<span className={styles.goldText}>Connect</span>
          </span>
        </Link>

        <nav className={styles.nav}>
          <Link href="/">Home</Link>
          <a href="#alumni">Alumni Directory</a>
          <Link href="/jobs">Job Board</Link>

          {session && (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/profile">My Profile</Link>
            </>
          )}
        </nav>

        <div className={styles.authLinks}>
          {authChecked &&
            (session ? (
              <button
                type="button"
                onClick={handleLogout}
                className={styles.loginButton}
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
                  Log in
                </Link>

                <Link href="/register" className={styles.joinButton}>
                  Join Network
                </Link>
              </>
            ))}
        </div>
      </header>

      {/* HERO SECTION */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>
            YOUR UNIVERSITY. YOUR NETWORK. YOUR FUTURE.
          </span>

          <h1>
            Your Alumni Network.
            <span> Your Next Opportunity.</span>
          </h1>

          <p>
            Stay connected with fellow graduates, build meaningful
            professional relationships, and discover opportunities
            that move your career forward.
          </p>

          <div className={styles.heroButtons}>
            <a href="#alumni" className={styles.primaryButton}>
              Explore Alumni
            </a>

            <a href="#jobs" className={styles.secondaryButton}>
              Find Jobs
            </a>
          </div>

          <div className={styles.heroNote}>
            <span className={styles.noteIcon}>✓</span>
            Connecting graduates. Creating opportunities.
          </div>
        </div>

        <div className={styles.heroCard}>
          <div className={styles.cardTop}>
            <span className={styles.cardIcon}>A</span>
            <span className={styles.onlineDot}></span>
          </div>

          <span className={styles.cardLabel}>THE ALUMNI COMMUNITY</span>
          <h2>Stay Connected</h2>

          <p>
            Your next opportunity could come from someone
            you studied with.
          </p>

          <div className={styles.connectionLine}>
            <div className={styles.avatarSmall}>A</div>
            <div className={styles.avatarSmall}>B</div>
            <div className={styles.avatarSmall}>C</div>
            <span>Build your network</span>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className={styles.stats}>
        <div>
          <h3>Connect</h3>
          <p>Reconnect with graduates</p>
        </div>

        <div>
          <h3>Discover</h3>
          <p>Find your alumni network</p>
        </div>

        <div>
          <h3>Explore</h3>
          <p>Discover career opportunities</p>
        </div>

        <div>
          <h3>Grow</h3>
          <p>Build your professional future</p>
        </div>
      </section>

      {/* ALUMNI DIRECTORY */}
      <section id="alumni" className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>OUR COMMUNITY</span>
            <h2>Meet Our Alumni</h2>

            <p>
              Discover graduates and explore where their careers have taken them.
            </p>
          </div>

          <span className={styles.resultCount}>
            {filteredAlumni.length} Alumni
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by name or employer..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />

          <select
            value={year}
            onChange={(e) => handleYearChange(e.target.value)}
          >
            <option value="">All graduation years</option>

            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading && <p>Loading alumni and jobs...</p>}

        {error && <p className={styles.error}>{error}</p>}

        {!loading && !error && filteredAlumni.length === 0 && (
          <p>No alumni found. Try another search.</p>
        )}

        {/* ALUMNI CARDS */}
        {!loading && !error && filteredAlumni.length > 0 && (
          <>
            <div className={styles.alumniGrid}>
              {visibleAlumni.map((person) => (
                <article className={styles.alumniCard} key={person.id}>
                  <div className={styles.alumniAvatar}>
                    {(person.name || "A").charAt(0).toUpperCase()}
                  </div>

                  <h3>{person.name}</h3>

                  <p className={styles.alumniEmployer}>
                    {person.employer}
                  </p>

                  <div className={styles.alumniDetails}>
                    <span>Graduation year</span>
                    <strong>{person.grad_year}</strong>
                  </div>

                  <span className={styles.alumniStatus}>
                    Alumni Member
                  </span>
                </article>
              ))}
            </div>

            {filteredAlumni.length > 5 && (
              <div className={styles.seeMoreContainer}>
                <button
                  type="button"
                  className={styles.seeMoreButton}
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll ? "Show Less ↑" : "See More Alumni →"}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* JOB OPPORTUNITIES */}
      <section id="jobs" className={styles.jobsSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionEyebrow}>
              CAREER OPPORTUNITIES
            </span>
            <h2>Explore Job Opportunities</h2>
            <p>
              Discover opportunities shared by members of our alumni community.
            </p>
          </div>

          <Link href="/jobs" className={styles.viewAll}>
            View All Jobs →
          </Link>
        </div>

        {!loading && jobs.length === 0 && (
          <p>No job opportunities are available yet.</p>
        )}

        <div className={styles.jobsGrid}>
          {jobs.slice(0, 3).map((job) => (
            <article className={styles.jobCard} key={job.id}>
              <div className={styles.jobIcon}>↗</div>
              <span className={styles.jobLabel}>CAREER OPPORTUNITY</span>
              <h3>{job.title}</h3>
              <p>{job.company}</p>
              <span className={styles.jobDate}>
                Posted {new Date(job.created_at).toLocaleDateString()}
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className={styles.cta}>
        <span>YOUR NETWORK IS YOUR STRENGTH</span>
        <h2>Your Next Opportunity Starts Here.</h2>
        <p>
          Join the AlumniConnect community and stay connected
          to opportunities and people that matter.
        </p>

        {session ? (
          <Link href="/dashboard" className={styles.ctaButton}>
            Go to Dashboard
          </Link>
        ) : (
          <Link href="/register" className={styles.ctaButton}>
            Join the Network
          </Link>
        )}
      </section>

      {/* FOOTER */}
      <footer className={styles.footer}>
        <Link href="/" className={styles.footerBrand}>
          AlumniConnect
        </Link>

        <p>Connecting graduates. Creating opportunities.</p>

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
          © {new Date().getFullYear()} AlumniConnect. All rights reserved.
        </small>
      </footer>
    </main>
  );
}
