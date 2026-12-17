
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import styles from "./page.module.css";

export default function DashboardPage() {
  const router = useRouter();

  const [name, setName] = useState("Alumni Member");
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        router.replace("/login");
        return;
      }

      const user = data.session.user;
      const fullName = user.user_metadata?.full_name;

      if (fullName) {
        setName(fullName);
      }

      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    setSigningOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      setSigningOut(false);
      return;
    }

    router.replace("/login");
  }

  if (loading) {
    return (
      <main className={styles.loadingPage}>
        Loading your dashboard...
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.logo}>
          Alumni<span>Connect</span>
        </Link>

        <div className={styles.headerRight}>
          <Link href="/profile" className={styles.profileLink}>
            My Profile
          </Link>

          <button
            onClick={handleLogout}
            className={styles.logoutButton}
            disabled={signingOut}
          >
            {signingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </header>

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>ALUMNICONNECT MEMBER AREA</p>

          <h1>
            Welcome back,
            <br />
            <span>{name}!</span>
          </h1>

          <p className={styles.heroDescription}>
            Stay connected with fellow graduates, discover career
            opportunities, and make the most of your alumni community.
          </p>

          <Link href="/" className={styles.primaryButton}>
            Explore Alumni Directory
          </Link>
        </div>

        <div className={styles.heroDecoration}>
          <div className={styles.decorationCircle}>
            <span>AC</span>
          </div>
          <p>Your Community. Your Network. Your Future.</p>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>YOUR ACCOUNT</p>
            <h2>Explore Your Dashboard</h2>
            <p>Everything you need in one place.</p>
          </div>
        </div>

        <div className={styles.cardGrid}>
          <Link href="/profile" className={styles.card}>
            <div className={styles.iconBox}>01</div>
            <h3>My Profile</h3>
            <p>
              View and update your personal information,
              graduation year, and employer.
            </p>
            <span className={styles.cardLink}>Manage Profile →</span>
          </Link>

          <Link href="/" className={styles.card}>
            <div className={styles.iconBox}>02</div>
            <h3>Alumni Directory</h3>
            <p>
              Discover fellow graduates and explore the
              professional alumni community.
            </p>
            <span className={styles.cardLink}>Explore Alumni →</span>
          </Link>

          <Link href="/jobs" className={styles.card}>
            <div className={styles.iconBox}>03</div>
            <h3>Job Board</h3>
            <p>
              Browse available job opportunities and discover
              new career possibilities.
            </p>
            <span className={styles.cardLink}>Explore Jobs →</span>
          </Link>

          <Link href="/jobs" className={styles.card}>
            <div className={styles.iconBox}>04</div>
            <h3>Job Opportunities</h3>
            <p>
              Stay informed about opportunities shared by
              members of the alumni community.
            </p>
            <span className={styles.cardLink}>View Opportunities →</span>
          </Link>
        </div>

        <div className={styles.notice}>
          <div>
            <h3>Grow with your alumni community</h3>
            <p>
              Keep your profile updated and stay connected
              with other graduates.
            </p>
          </div>

          <Link href="/profile" className={styles.secondaryButton}>
            Update My Profile
          </Link>
        </div>
      </section>

      <footer className={styles.footer}>
        © 2026 AlumniConnect. All rights reserved.
      </footer>
    </main>
  );
}
