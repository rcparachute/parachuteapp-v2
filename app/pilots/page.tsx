"use client"

import { useEffect, useState } from "react"

const STORAGE_KEY = "pilots"

export default function PilotsPage() {
  const [pilots, setPilots] = useState<any[]>([])
  const [search, setSearch] = useState("")

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      setPilots(JSON.parse(saved))
    }
  }, [])

  // 🚫 velden die we NIET willen tonen
  const hiddenFields = ["createdAt", "updatedAt"]

  const filtered = pilots.filter(p =>
    Object.values(p).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  )

  const visibleKeys =
    pilots.length > 0
      ? Object.keys(pilots[0]).filter(key => !hiddenFields.includes(key))
      : []

  return (
    <main style={{ padding: "20px" }}>
      <h1>Piloten Database</h1>

      <input
        placeholder="Zoeken..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: "15px", padding: "8px", width: "300px" }}
      />

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {visibleKeys.map(key => (
              <th
                key={key}
                style={{
                  borderBottom: "1px solid #ccc",
                  padding: "6px",
                  textAlign: "center",
                }}
              >
                {key}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {filtered.map((p, i) => (
            <tr
              key={p.id || i}
              style={{
                backgroundColor: i % 2 === 0 ? "#f2f2f2" : "white",
              }}
            >
              {visibleKeys.map((key, idx) => (
                <td
                  key={idx}
                  style={{
                    padding: "6px",
                    textAlign: "center",
                  }}
                >
                  {String(p[key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  )
}