"use client"

import { useEffect, useState } from "react"

const PILOTS_KEY = "pilots"
const CONTESTS_KEY = "contests"
const PARTICIPANTS_KEY = "contestParticipants"

export default function RegistrationPage() {
  const [pilots, setPilots] = useState<any[]>([])
  const [contests, setContests] = useState<any[]>([])
  const [participants, setParticipants] = useState<any[]>([])

  const [selectedContest, setSelectedContest] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    const p = localStorage.getItem(PILOTS_KEY)
    const c = localStorage.getItem(CONTESTS_KEY)
    const pa = localStorage.getItem(PARTICIPANTS_KEY)

    if (p) setPilots(JSON.parse(p))
    if (c) setContests(JSON.parse(c))
    if (pa) setParticipants(JSON.parse(pa))
  }, [])

  function saveParticipants(data: any[]) {
    setParticipants(data)
    localStorage.setItem(PARTICIPANTS_KEY, JSON.stringify(data))
  }

  function recalculateStartNumbers(list: any[]) {
    return list.map((p, index) => ({
      ...p,
      startNumber: index + 1,
    }))
  }

  function getFee(pilot: any, contest: any) {
    if (!contest?.entryFees) return 0
    return contest.entryFees[pilot.Status] || 0
  }

  function addParticipant(pilot: any) {
    if (!selectedContest) return

    const contest = contests.find(c => c.id === selectedContest)
    if (!contest) return

    const existing = participants.filter(
      p => p.contestId === selectedContest
    )

    const exists = existing.find(p => p.pilotId === pilot.ID)
    if (exists) return

    const newEntry = {
      id: Date.now().toString(),
      contestId: selectedContest,
      pilotId: pilot.ID,
      pilot,
      startNumber: 0,
      paid: false,

      // 🔥 NIEUW
      amount: getFee(pilot, contest),
    }

    const updated = recalculateStartNumbers([
      ...existing,
      newEntry,
    ])

    const others = participants.filter(
      p => p.contestId !== selectedContest
    )

    saveParticipants([...others, ...updated])
  }

  function togglePaid(id: string) {
    const updated = participants.map(p =>
      p.id === id ? { ...p, paid: !p.paid } : p
    )
    saveParticipants(updated)
  }

  function removeParticipant(id: string) {
    const remaining = participants.filter(p => p.id !== id)

    const current = remaining.filter(
      p => p.contestId === selectedContest
    )

    const recalculated = recalculateStartNumbers(current)

    const others = remaining.filter(
      p => p.contestId !== selectedContest
    )

    saveParticipants([...others, ...recalculated])
  }

  const filteredPilots =
    search.length > 0
      ? pilots.filter(p =>
          Object.values(p).some(val =>
            String(val).toLowerCase().includes(search.toLowerCase())
          )
        )
      : []

  const contestParticipants = participants
    .filter(p => p.contestId === selectedContest)
    .sort((a, b) => a.startNumber - b.startNumber)

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    tableLayout: "fixed" as const,
    backgroundColor: "white",
    borderRadius: "8px",
    overflow: "hidden",
  }

  const cellStyle = {
    textAlign: "center" as const,
    padding: "10px",
    borderBottom: "1px solid #eee",
  }

  const headerStyle = {
    ...cellStyle,
    fontWeight: "bold",
    backgroundColor: "#f5f7fa",
  }

  return (
    <main style={{ padding: "20px", background: "#f0f2f5", minHeight: "100vh" }}>
      <h1>Inschrijving</h1>

      <select
        value={selectedContest}
        onChange={e => setSelectedContest(e.target.value)}
        style={{ marginBottom: "20px", padding: "8px" }}
      >
        <option value="">Kies wedstrijd</option>
        {contests.map(c => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.date})
          </option>
        ))}
      </select>

      {selectedContest && (
        <>
          <input
            placeholder="Zoek piloot..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ marginBottom: "15px", padding: "8px", width: "300px" }}
          />

          {search.length > 0 && (
            <>
              <h3>Zoekresultaten</h3>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={headerStyle}>ID</th>
                    <th style={headerStyle}>Naam</th>
                    <th style={headerStyle}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPilots.slice(0, 20).map(p => (
                    <tr key={p.ID}>
                      <td style={cellStyle}>{p.ID}</td>
                      <td style={cellStyle}>{p.Vorname} {p.Name}</td>
                      <td style={cellStyle}>
                        <button
                          style={{ background: "#4CAF50", color: "white", padding: "6px 12px", borderRadius: "6px" }}
                          onClick={() => addParticipant(p)}
                        >
                          Toevoegen
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          <h3 style={{ marginTop: "25px" }}>Deelnemers</h3>

          <table style={tableStyle}>
            <thead>
              <tr>
                <th style={headerStyle}>StartNr</th>
                <th style={headerStyle}>ID</th>
                <th style={headerStyle}>Naam</th>
                <th style={headerStyle}>€</th>
                <th style={headerStyle}>Betaald</th>
                <th style={headerStyle}></th>
              </tr>
            </thead>
            <tbody>
              {contestParticipants.map(p => (
                <tr
                  key={p.id}
                  style={{
                    backgroundColor: p.paid ? "#e8f5e9" : "white"
                  }}
                >
                  <td style={cellStyle}>{p.startNumber}</td>
                  <td style={cellStyle}>{p.pilotId}</td>
                  <td style={cellStyle}>{p.pilot.Vorname} {p.pilot.Name}</td>
                  <td style={cellStyle}>€{p.amount}</td>
                  <td style={cellStyle}>
                    <input
                      type="checkbox"
                      checked={p.paid}
                      onChange={() => togglePaid(p.id)}
                    />
                  </td>
                  <td style={cellStyle}>
                    <button
                      style={{ background: "#f44336", color: "white", padding: "6px 12px", borderRadius: "6px" }}
                      onClick={() => removeParticipant(p.id)}
                    >
                      Verwijder
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  )
}