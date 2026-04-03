"use client"

import { useRouter } from "next/navigation"

export default function HomePage() {
  const router = useRouter()

  const buttonStyle = {
    padding: "20px",
    fontSize: "18px",
    borderRadius: "10px",
    border: "none",
    cursor: "pointer",
    background: "#ffffff",
    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
    transition: "0.2s",
  }

  const containerStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginTop: "30px",
  }

  return (
    <main
      style={{
        padding: "30px",
        background: "#f0f2f5",
        minHeight: "100vh",
      }}
    >
      <h1>Parachute Wedstrijd App</h1>
      <p>Kies een onderdeel:</p>

      <div style={containerStyle}>
        <button
          style={buttonStyle}
          onClick={() => router.push("/pilots")}
        >
          👨‍✈️ Piloten
        </button>

        <button
          style={buttonStyle}
          onClick={() => router.push("/contests")}
        >
          🏆 Wedstrijden
        </button>

        <button
          style={buttonStyle}
          onClick={() => router.push("/registration")}
        >
          📝 Inschrijving
        </button>

        <button
          style={buttonStyle}
          onClick={() => router.push("/dashboard")}
        >
          📊 Dashboard
        </button>
      </div>
    </main>
  )
}