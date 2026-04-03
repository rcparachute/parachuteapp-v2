"use client"

import { useEffect, useState } from "react"

const PARTICIPANTS_KEY = "contestParticipants"
const CONTESTS_KEY = "contests"
const PILOTS_KEY = "pilots"
const SCORES_KEY = "scores"

export default function ScoringPage() {
  const [contests, setContests] = useState<any[]>([])
  const [participants, setParticipants] = useState<any[]>([])
  const [pilots, setPilots] = useState<any[]>([])

  const [selectedContest, setSelectedContest] = useState<any>(null)
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null)

  const [rounds, setRounds] = useState<any[]>([])
  const [allScores, setAllScores] = useState<any>({})

  useEffect(() => {
    const c = localStorage.getItem(CONTESTS_KEY)
    const p = localStorage.getItem(PARTICIPANTS_KEY)
    const pl = localStorage.getItem(PILOTS_KEY)
    const s = localStorage.getItem(SCORES_KEY)

    if (c) setContests(JSON.parse(c))
    if (p) setParticipants(JSON.parse(p))
    if (pl) setPilots(JSON.parse(pl))
    if (s) setAllScores(JSON.parse(s))
  }, [])

  function saveScores(data: any) {
    setAllScores(data)
    localStorage.setItem(SCORES_KEY, JSON.stringify(data))
  }

  function getPilot(pilotId: string) {
    return pilots.find(p => p.id === pilotId || p.ID === pilotId)
  }

  function getName(p: any) {
    const pilot = getPilot(p.pilotId)
    if (!pilot) return "-"
    return `${pilot.Vorname || ""} ${pilot.Name || ""}`
  }

  function getRoundsCount() {
    if (!selectedContest) return 4
    return selectedContest.type === "DM" ? 6 : 4
  }

  function clamp(val: number) {
    if (val < 0) return 0
    if (val > 500) return 500
    return val
  }

  function calculateRound(r: any) {
    let total = 0

    if (!r.jumpExecuted) total += 2500
    if (!r.canopyOpen) total += 1800
    if (!r.freeFall) total += 500

    if (r.landing === "Z") total += Number(r.landingValue || 0)
    if (r.landing === "P") total += 700
    if (r.landing === "A") total += 1200

    if (r.circleTouch) total += 100
    if (r.foreignHelp) total += 1200

    return total
  }

  function selectParticipant(p: any) {
    setSelectedParticipant(p)

    const key = `${selectedContest.id}_${p.id}`

    if (allScores[key]) {
      setRounds(allScores[key])
    } else {
      const count = getRoundsCount()

      setRounds(
        Array.from({ length: count }, (_, i) => ({
          round: i + 1,
          jumpExecuted: true,
          canopyOpen: true,
          freeFall: true,
          landing: "Z",
          landingValue: 0,
          circleTouch: false,
          foreignHelp: false,
          total: 0,
        }))
      )
    }
  }

  function updateRound(i: number, field: string, value: any) {
    const updated = [...rounds]

    if (field === "landingValue") {
      value = clamp(Number(value))
    }

    updated[i][field] = value
    updated[i].total = calculateRound(updated[i])

    setRounds(updated)

    if (selectedParticipant) {
      const key = `${selectedContest.id}_${selectedParticipant.id}`
      saveScores({
        ...allScores,
        [key]: updated,
      })
    }
  }

  function totalScore() {
    return rounds.reduce((sum, r) => sum + r.total, 0)
  }

  const filteredParticipants = participants.filter(
    p => p.contestId === selectedContest?.id
  )

  return (
    <main style={page}>
      <h1>Scorekaart</h1>

      {/* WEDSTRIJD */}
      <div style={card}>
        <h3>1. Kies wedstrijd</h3>

        <select
          style={select}
          onChange={e =>
            setSelectedContest(
              contests.find(c => c.id === e.target.value)
            )
          }
        >
          <option value="">-- kies --</option>
          {contests.map(c => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.date}) [{c.type}]
            </option>
          ))}
        </select>
      </div>

      {/* DEELNEMERS */}
      {selectedContest && (
        <div style={card}>
          <h3>2. Kies deelnemer</h3>

          {filteredParticipants.map(p => (
            <button
              key={p.id}
              onClick={() => selectParticipant(p)}
              style={btn}
            >
              #{p.startNr} — {getName(p)}
            </button>
          ))}
        </div>
      )}

      {/* SCOREKAART */}
      {selectedParticipant && (
        <div style={card}>
          <h2>
            {getName(selectedParticipant)} (#{selectedParticipant.startNr})
          </h2>

          <table style={table}>
            <thead>
              <tr>
                <th>Onderdeel</th>
                {rounds.map(r => (
                  <th key={r.round}>{r.round}</th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* Sprong */}
              <tr>
                <td>Sprong uitgevoerd</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <input
                      type="checkbox"
                      checked={r.jumpExecuted}
                      onChange={e =>
                        updateRound(i, "jumpExecuted", e.target.checked)
                      }
                    />
                  </td>
                ))}
              </tr>

              {/* Scherm */}
              <tr>
                <td>Scherm geopend</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <input
                      type="checkbox"
                      checked={r.canopyOpen}
                      onChange={e =>
                        updateRound(i, "canopyOpen", e.target.checked)
                      }
                    />
                  </td>
                ))}
              </tr>

              {/* Fall */}
              <tr>
                <td>Vrije val zichtbaar</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <input
                      type="checkbox"
                      checked={r.freeFall}
                      onChange={e =>
                        updateRound(i, "freeFall", e.target.checked)
                      }
                    />
                  </td>
                ))}
              </tr>

              {/* Landing */}
              <tr>
                <td>Landing (A/P/Z)</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <select
                      value={r.landing}
                      onChange={e =>
                        updateRound(i, "landing", e.target.value)
                      }
                    >
                      <option value="Z">Z</option>
                      <option value="P">P</option>
                      <option value="A">A</option>
                    </select>
                  </td>
                ))}
              </tr>

              {/* Waarde */}
              <tr>
                <td>Landing waarde</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    {r.landing === "Z" ? (
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={r.landingValue}
                        onChange={e =>
                          updateRound(i, "landingValue", e.target.value)
                        }
                        style={{ width: "60px" }}
                      />
                    ) : (
                      "-"
                    )}
                  </td>
                ))}
              </tr>

              {/* Kreis */}
              <tr>
                <td>Kreis betreden</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <input
                      type="checkbox"
                      checked={r.circleTouch}
                      onChange={e =>
                        updateRound(i, "circleTouch", e.target.checked)
                      }
                    />
                  </td>
                ))}
              </tr>

              {/* Fremd */}
              <tr>
                <td>Fremdeingriff</td>
                {rounds.map((r, i) => (
                  <td key={i}>
                    <input
                      type="checkbox"
                      checked={r.foreignHelp}
                      onChange={e =>
                        updateRound(i, "foreignHelp", e.target.checked)
                      }
                    />
                  </td>
                ))}
              </tr>

              {/* TOTAL */}
              <tr>
                <td><b>Ronde score</b></td>
                {rounds.map((r, i) => (
                  <td key={i}><b>{r.total}</b></td>
                ))}
              </tr>
            </tbody>
          </table>

          <h2 style={{ marginTop: "15px" }}>
            Totaal: {totalScore()}
          </h2>
        </div>
      )}
    </main>
  )
}

/* STYLING */

const page = {
  padding: "30px",
  background: "#eef1f5",
  minHeight: "100vh",
}

const card = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  marginBottom: "20px",
}

const select = {
  padding: "8px",
  width: "250px",
}

const btn = {
  display: "block",
  width: "100%",
  marginBottom: "6px",
  padding: "10px",
}

const table = {
  width: "100%",
  borderCollapse: "collapse",
}
