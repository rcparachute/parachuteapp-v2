"use client";

import Link from "next/link";

export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #eef2f7, #e3e8ee)",
        padding: "40px",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* HEADER */}
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 32, marginBottom: 5 }}>
          ✈️ Parachute Wedstrijd App
        </h1>
        <p style={{ color: "#666", fontSize: 16 }}>
          Beheer wedstrijden, inschrijvingen en scores
        </p>
      </div>

      {/* GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
        }}
      >
        <Card href="/pilots" title="Piloten" icon="👨‍✈️" color="#4f46e5" />
        <Card href="/contests" title="Wedstrijden" icon="🏆" color="#f59e0b" />
        <Card href="/registration" title="Inschrijving" icon="📝" color="#10b981" />
        <Card href="/scoring" title="Scoring" icon="📊" color="#3b82f6" />
        <Card href="/ranking" title="Klassement" icon="🥇" color="#ef4444" />
      </div>
    </main>
  );
}

/* CARD COMPONENT */
function Card({
  href,
  title,
  icon,
  color,
}: {
  href: string;
  title: string;
  icon: string;
  color: string;
}) {
  return (
    <Link href={href} style={{ textDecoration: "none" }}>
      <div
        style={{
          background: "white",
          borderRadius: "18px",
          padding: "30px",
          height: "120px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: "10px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
          transition: "all 0.2s ease",
          border: "1px solid #eee",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-5px)";
          e.currentTarget.style.boxShadow =
            "0 15px 35px rgba(0,0,0,0.12)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow =
            "0 10px 25px rgba(0,0,0,0.08)";
        }}
      >
        <div style={{ fontSize: 26 }}>{icon}</div>

        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            color: "#222",
          }}
        >
          {title}
        </div>

        {/* accent lijn */}
        <div
          style={{
            height: 4,
            width: 40,
            borderRadius: 2,
            background: color,
          }}
        />
      </div>
    </Link>
  );
}