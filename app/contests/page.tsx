"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "contests"

export default function ContestsPage() {
  const [contests, setContests] = useState<any[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: "",
    date: "",
    location: "",
    country: "",
    type: "EPT",
    rounds: 4,
    season: "",
    feeErw: "10",
    feeJug: "5",
  })

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setContests(JSON.parse(saved))
    }
  }, [])

  function save(data: any[]) {
    setContests(data)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }

  function handleSubmit() {
    if (!form.name) return

    const contestData = {
      name: form.name,
      date: form.date,
      location: form.location,
      country: form.country,
      type: form.type,
      rounds: form.rounds,
      season: form.season,
      entryFees: {
        Erw: Number(form.feeErw || 0),
        Jug: Number(form.feeJug || 0),
      },
    }

    if (editingId) {
      const updated = contests.map(c =>
        c.id === editingId ? { ...c, ...contestData } : c
      )
      save(updated)
      setEditingId(null)
    } else {
      const newContest = {
        id: Date.now().toString(),
        ...contestData,
      }
      save([...contests, newContest])
    }

    resetForm()
  }

  function editContest(c: any) {
    setForm({
      name: c.name || "",
      date: c.date || "",
      location: c.location || "",
      country: c.country || "",
      type: c.type || "EPT",
      rounds: c.rounds || 4,
      season: c.season || "",
      feeErw: String(c.entryFees?.Erw ?? 10),
      feeJug: String(c.entryFees?.Jug ?? 5),
    })

    setEditingId(c.id)
  }

  function deleteContest(id: string) {
    const updated = contests.filter(c => c.id !== id)
    save(updated)
  }

  function resetForm() {
    setForm({
      name: "",
      date: "",
      location: "",
      country: "",
      type: "EPT",
      rounds: 4,
      season: "",
      feeErw: "10",
      feeJug: "5",
    })
  }

  const inputStyle = {
    padding: "8px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  }

  const labelStyle = {
    fontSize: "12px",
    color: "#666",
    marginBottom: "2px",
  }

  return (
    <main style={{ padding: "20px", maxWidth: "900px" }}>
      <h1>Wedstrijden</h1>

      {/* FORM */}
      <div
        style={{
          marginBottom: "20px",
          padding: "20px",
          borderRadius: "10px",
          background: "#f9fafb",
        }}
      >
        <h3>{editingId ? "Bewerk wedstrijd" : "Nieuwe wedstrijd"}</h3>

        <div style={{ display: "grid", gap: "12px" }}>
          <div>
            <div style={labelStyle}>Naam</div>
            <input
              style={inputStyle}
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div>
            <div style={labelStyle}>Datum</div>
            <input
              type="date"
              style={inputStyle}
              value={form.date}
              onChange={e => setForm({ ...form, date: e.target.value })}
            />
          </div>

          <div>
            <div style={labelStyle}>Plaats</div>
            <input
              style={inputStyle}
              value={form.location}
              onChange={e => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div>
            <div style={labelStyle}>Land</div>
            <input
              style={inputStyle}
              value={form.country}
              onChange={e => setForm({ ...form, country: e.target.value })}
            />
          </div>

          <div>
            <div style={labelStyle}>Type</div>
            <select
              style={inputStyle}
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
            >
              <option>EPT</option>
              <option>DM</option>
              <option>EK</option>
              <option>NK</option>
            </select>
          </div>

          <div>
            <div style={labelStyle}>Rondes</div>
            <input
              type="number"
              style={inputStyle}
              value={form.rounds}
              onChange={e =>
                setForm({ ...form, rounds: Number(e.target.value) })
              }
            />
          </div>

          <div>
            <div style={labelStyle}>Seizoen</div>
            <input
              style={inputStyle}
              value={form.season}
              onChange={e => setForm({ ...form, season: e.target.value })}
            />
          </div>

          {/* 💰 PRIJZEN */}
          <div style={{ display: "flex", gap: "10px" }}>
            <div>
              <div style={labelStyle}>Erw €</div>
              <input
                style={inputStyle}
                value={form.feeErw}
                onChange={e => setForm({ ...form, feeErw: e.target.value })}
              />
            </div>

            <div>
              <div style={labelStyle}>Jug €</div>
              <input
                style={inputStyle}
                value={form.feeJug}
                onChange={e => setForm({ ...form, feeJug: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: "10px" }}>
            <button onClick={handleSubmit}>
              {editingId ? "Opslaan" : "Toevoegen"}
            </button>

            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null)
                  resetForm()
                }}
                style={{ marginLeft: "10px" }}
              >
                Annuleer
              </button>
            )}
          </div>
        </div>
      </div>

      {/* LIST */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Naam</th>
            <th>Datum</th>
            <th>Plaats</th>
            <th>Land</th>
            <th>Type</th>
            <th>Rondes</th>
            <th>Seizoen</th>
            <th>Erw €</th>
            <th>Jug €</th>
            <th>Acties</th>
          </tr>
        </thead>

        <tbody>
          {contests.map((c, i) => (
            <tr
              key={c.id}
              style={{
                backgroundColor: i % 2 === 0 ? "#f2f2f2" : "white",
              }}
            >
              <td>{c.name}</td>
              <td>{c.date}</td>
              <td>{c.location}</td>
              <td>{c.country}</td>
              <td>{c.type}</td>
              <td>{c.rounds}</td>
              <td>{c.season}</td>
              <td>€{c.entryFees?.Erw}</td>
              <td>€{c.entryFees?.Jug}</td>
              <td>
                <button onClick={() => editContest(c)}>Edit</button>
                <button
                  onClick={() => deleteContest(c.id)}
                  style={{ marginLeft: "5px" }}
                >
                  Verwijder
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}