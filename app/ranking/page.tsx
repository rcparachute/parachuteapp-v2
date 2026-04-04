"use client";

import { useEffect, useState } from "react";

export default function RankingPage() {
  const [contests, setContests] = useState<any[]>([]);
  const [participants, setParticipants] = useState<any[]>([]);
  const [pilots, setPilots] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);

  const [selectedContestId, setSelectedContestId] = useState("");
  const [sortMode, setSortMode] = useState<"score" | "startNr">("score");

  useEffect(() => {
    setContests(JSON.parse(localStorage.getItem("contests") || "[]"));
    setParticipants(JSON.parse(localStorage.getItem("contestParticipants") || "[]"));
    setPilots(JSON.parse(localStorage.getItem("pilots") || "[]"));
    setScores(JSON.parse(localStorage.getItem("scores") || "[]"));
  }, []);

  const contest = contests.find(c => c.id === selectedContestId);

  function getPilot(pilotId: string) {
    return pilots.find(p => p.ID === pilotId || p.id === pilotId);
  }

  function berekenTotaal(rondes: any[], globalFaults: any) {
    if (!rondes) return 0;

    const rondeScores = rondes.map((r: any) => {
      let score = 0;

      if (!r.sprong) score += 2500;
      if (!r.scherm) score += 1800;
      if (!r.vrijeVal) score += 500;

      if (r.landingType === "A") score += 1200;
      if (r.landingType === "P") score += 700;
      if (r.landingType === "Z") score += Number(r.landingWaarde || 0);

      if (!r.fremd) score += 1200;
      if (!r.kreis) score += 100;

      if (r.joker) return Number(r.jokerLanding || 0);

      return score;
    });

    const globalPenalty =
      (!globalFaults?.menselijk ? 150 : 0) +
      (!globalFaults?.kombi ? 150 : 0) +
      (!globalFaults?.gurtzeug ? 150 : 0);

    return rondeScores.reduce((a, b) => a + b, 0) + globalPenalty;
  }

  let deelnemers = participants
    .filter(p => p.contestId === selectedContestId)
    .map(p => {
      const pilot = getPilot(p.pilotId);

      const score = scores.find(
        s =>
          s.participantId === p.id &&
          s.contestId === selectedContestId
      );

      const totaal = score
        ? berekenTotaal(score.rondes, score.globalFaults)
        : 0;

      return {
        ...p,
        naam: `${pilot?.Vorname} ${pilot?.Name}`,
        land: pilot?.Land || "",
        totaal,
      };
    });

  deelnemers.sort((a, b) =>
    sortMode === "score" ? a.totaal - b.totaal : a.startNr - b.startNr
  );

  const top3 = deelnemers.slice(0, 3);

  function printPage() {
    window.print();
  }

 function printCertificate(d: any, index: number) {
  const w = window.open("", "_blank");
  if (!w) return;

  w.document.write(`
    <html>
      <head>
        <title>Urkunde</title>
        <style>
          body {
            margin: 0;
            font-family: Arial, sans-serif;
          }

          .container {
            width: 100%;
            height: 100vh;
            position: relative;
            padding: 40px;
            box-sizing: border-box;
          }

          .logo {
            position: absolute;
            top: 40px;
            left: 40px;
            width: 120px;
          }

          .vertical {
            position: absolute;
            right: 20px;
            top: 50%;
            transform: rotate(90deg) translateY(-50%);
            transform-origin: right;
            font-size: 28px;
            font-weight: bold;
            letter-spacing: 2px;
          }

          .center {
            text-align: center;
            margin-top: 120px;
          }

          .title {
            font-size: 28px;
            margin-bottom: 20px;
          }

          .name {
            font-size: 42px;
            font-weight: bold;
            margin: 20px 0;
          }

          .place {
            font-size: 30px;
            color: red;
            margin: 20px 0;
          }

          .score {
            font-size: 22px;
            margin-top: 20px;
          }

          .bottom {
            position: absolute;
            bottom: 40px;
            left: 40px;
            right: 40px;
            display: flex;
            justify-content: space-between;
            font-size: 14px;
          }
        </style>
      </head>

      <body>
        <div class="container">

          <img src="/logo.png" class="logo" />

          <div class="vertical">
            EUROPEAN PARA TROPHY
          </div>

          <div class="center">
            <div class="title">
              im Fallschirmzielspringen
            </div>

            <div class="name">
              ${d.naam}
            </div>

            <div class="place">
              ${index + 1}. Platz
            </div>

            <div class="score">
              ${d.totaal} Punkte
            </div>

            <div style="margin-top:20px;">
              ${contest?.name} (${contest?.date})
            </div>
          </div>

          <div class="bottom">
            <div>Wettbewerbsleitung Sport</div>
            <div>Wettbewerbsleitung Verein</div>
          </div>

        </div>
      </body>
    </html>
  `);

  w.document.close();
  w.print();
}

  return (
    <main style={{ padding: 30, maxWidth: 1100, margin: "auto" }}>
      <h1>🏆 Klassement</h1>

      <select
        value={selectedContestId}
        onChange={(e) => setSelectedContestId(e.target.value)}
        style={{ marginBottom: 20, padding: 8 }}
      >
        <option value="">-- kies wedstrijd --</option>
        {contests.map(c => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.date})
          </option>
        ))}
      </select>

      {contest && (
        <>
          {/* KNOPPEN */}
          <div className="no-print" style={{ marginBottom: 20, display: "flex", gap: 10 }}>
            <button onClick={() => setSortMode("score")}>Score</button>
            <button onClick={() => setSortMode("startNr")}>StartNr</button>
            <button onClick={printPage}>🖨️ Print</button>
          </div>

          {/* PODIUM */}
          <div style={{ display: "flex", gap: 20, marginBottom: 30 }}>
            {top3.map((p, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  padding: 20,
                  borderRadius: 12,
                  textAlign: "center",
                  background:
                    i === 0 ? "#ffd700" : i === 1 ? "#c0c0c0" : "#cd7f32",
                }}
              >
                <div style={{ fontSize: 24 }}>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : "🥉"}
                </div>
                <div><b>{p.naam}</b></div>
                <div>{p.land}</div>
                <div>{p.totaal}</div>
              </div>
            ))}
          </div>

          {/* TABEL */}
          <table style={table}>
            <thead style={thead}>
              <tr>
                <th style={th}>Platz</th>
                <th style={th}>StartNr</th>
                <th style={th}>ID</th>
                <th style={th}>Naam</th>
                <th style={th}>Land</th>
                <th style={th}>Score</th>
                <th className="no-print" style={th}></th>
              </tr>
            </thead>

            <tbody>
              {deelnemers.map((d, i) => (
                <tr key={d.id}>
                  <td style={td}>{i + 1}</td>
                  <td style={td}>{d.startNr}</td>
                  <td style={td}>{d.pilotId}</td>
                  <td style={td}>{d.naam}</td>
                  <td style={td}>{d.land}</td>
                  <td style={td}>{d.totaal}</td>
                  <td className="no-print" style={td}>
                    <button onClick={() => printCertificate(d, i)}>
                      🖨️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* PRINT CSS */}
          <style jsx global>{`
            @media print {
              .no-print {
                display: none;
              }
              body {
                background: white;
              }
            }
          `}</style>
        </>
      )}
    </main>
  );
}

/* STYLES */
const table = {
  width: "100%",
  borderCollapse: "collapse" as const,
  background: "white",
};

const thead = {
  background: "#facc15",
};

const th = {
  padding: "10px",
  textAlign: "left" as const,
};

const td = {
  padding: "10px",
  borderBottom: "1px solid #eee",
};