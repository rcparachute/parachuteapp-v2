"use client"

import { useEffect, useState } from "react"

const CONTESTS_KEY = "contests"
const PARTICIPANTS_KEY = "contestParticipants"

export default function DashboardPage() {
  const [contests, setContests] = useState<any[]>([])
  const [participants, setParticipants] = useState<any[]>([])

  useEffect(() => {
    const c = localStorage.getItem(CONTESTS_KEY)
    const p = localStorage.getItem(PARTICIPANTS_KEY)

    if (c) setContests(JSON.parse(c))
    if (p) setParticipants(JSON.parse(p))
  }, [])

  function getStats(contestId: string) {
    const list = participants.filter(p => p.contestId === contestId)

    const totalParticipants = list.length

    const paidCount = list.filter(p => p.paid).length

    const totalAmount = list.reduce((sum, p) => sum + (p.amount || 0), 0)

    const paidAmount = list
      .filter(p => p.paid)
      .reduce((sum, p) => sum + (p.amount || 0), 0)

    const openAmount = totalAmount - paidAmount

    return {
      totalParticipants,
      paidCount,
      totalAmount,
      openAmount,
    }
  }

  const cardStyle = {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    marginBottom: "15px",
    boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
  }

  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    marginTop: "8px",
  }

  return (
    <main style={{ padding: "20px", background: "#f0f2f5", minHeight: "100vh" }}>
      <h1>Dashboard</h1>

      {contests.map(c => {
        const stats = getStats(c.id)

        return (
          <div key={c.id} style={cardStyle}>
            <h2>
              {c.name} ({c.date})
            </h2>

            <div style={rowStyle}>
              <span>Deelnemers</span>
              <strong>{stats.totalParticipants}</strong>
            </div>

            <div style={rowStyle}>
              <span>Betaald</span>
              <strong>
                {stats.paidCount} / {stats.totalParticipants}
              </strong>
            </div>

            <div style={rowStyle}>
              <span>Totaal €</span>
              <strong>€{stats.totalAmount}</strong>
            </div>

            <div style={rowStyle}>
              <span>Openstaand €</span>
              <strong style={{ color: stats.openAmount > 0 ? "red" : "green" }}>
                €{stats.openAmount}
              </strong>
            </div>
          </div>
        )
      })}
    </main>
  )
}