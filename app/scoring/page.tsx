"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "scores";

export default function ScorePage() {
  const [contests, setContests] = useState<any[]>([]);
  const [participants, setParticipants] = useState<any[]>([]);
  const [pilots, setPilots] = useState<any[]>([]);

  const [selectedContestId, setSelectedContestId] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState<any>(null);

  const [rondes, setRondes] = useState<any[]>([]);

  const [globalFaults, setGlobalFaults] = useState({
    menselijk: true,
    kombi: true,
    gurtzeug: true,
  });

  useEffect(() => {
    setContests(JSON.parse(localStorage.getItem("contests") || "[]"));
    setParticipants(JSON.parse(localStorage.getItem("contestParticipants") || "[]"));
    setPilots(JSON.parse(localStorage.getItem("pilots") || "[]"));
  }, []);

  const contest = contests.find(c => c.id === selectedContestId);
  const deelnemers = participants.filter(p => p.contestId === selectedContestId);

  function getPilot(pilotId: string) {
    return pilots.find(p => p.ID === pilotId || p.id === pilotId);
  }

  useEffect(() => {
    if (!selectedParticipant || !contest) return;

    let all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    const bestaande = all.find(
      (s: any) =>
        s.participantId === selectedParticipant.id &&
        s.contestId === contest.id
    );

    if (bestaande) {
      setRondes(bestaande.rondes);
      setGlobalFaults(bestaande.globalFaults || globalFaults);
      return;
    }

    const aantal = contest.type === "DM" ? 6 : 4;

    const init = Array.from({ length: aantal }, () => ({
      sprong: true,
      scherm: true,
      vrijeVal: true,
      landingType: "Z",
      landingWaarde: 0,
      fremd: true,
      kreis: true,
      sleperId: "",
      joker: false,
      jokerLanding: 0,
    }));

    setRondes(init);
  }, [selectedParticipant, contest]);

  // SCORE BEREKENING
  const berekenNormaal = (r: any) => {
    let score = 0;

    if (!r.sprong) score += 2500;
    if (!r.scherm) score += 1800;
    if (!r.vrijeVal) score += 500;

    if (r.landingType === "A") score += 1200;
    if (r.landingType === "P") score += 700;
    if (r.landingType === "Z") score += Number(r.landingWaarde || 0);

    if (!r.fremd) score += 1200;
    if (!r.kreis) score += 100;

    return score;
  };

  const berekenRonde = (r: any) => {
    if (r.joker) return Number(r.jokerLanding || 0);
    return berekenNormaal(r);
  };

  const rondeScores = rondes.map(berekenRonde);

  const globalPenalty =
    (!globalFaults.menselijk ? 150 : 0) +
    (!globalFaults.kombi ? 150 : 0) +
    (!globalFaults.gurtzeug ? 150 : 0);

  const totaal =
    rondeScores.reduce((a, b) => a + b, 0) + globalPenalty;

  function saveScore() {
    if (!selectedParticipant || !contest) return;

    let all = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    const updated = [
      ...all.filter(
        (s: any) =>
          !(
            s.participantId === selectedParticipant.id &&
            s.contestId === contest.id
          )
      ),
      {
        participantId: selectedParticipant.id,
        contestId: contest.id,
        rondes,
        globalFaults,
      },
    ];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    alert("Score opgeslagen");
  }

  // STYLES (Excel look)
  const cellLeft = {
    border: "1px solid #ccc",
    padding: "6px",
    textAlign: "left" as const,
  };

  const cellCenter = {
    border: "1px solid #ccc",
    padding: "6px",
    textAlign: "center" as const,
  };

  return (
    <main style={{ padding: 20, maxWidth: 1200, margin: "auto" }}>
      <h1>Scorekaart</h1>

      {/* WEDSTRIJD */}
      <select
        value={selectedContestId}
        onChange={(e) => {
          setSelectedContestId(e.target.value);
          setSelectedParticipant(null);
        }}
      >
        <option value="">-- kies wedstrijd --</option>
        {contests.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.date}) [{c.type}]
          </option>
        ))}
      </select>

      {/* DEELNEMERS */}
      <div style={{ marginTop: 20 }}>
        {deelnemers.map((d) => {
          const pilot = getPilot(d.pilotId);
          return (
            <div
              key={d.id}
              onClick={() => setSelectedParticipant(d)}
              style={{
                padding: 10,
                border: "1px solid #ccc",
                marginTop: 5,
                cursor: "pointer",
                background:
                  selectedParticipant?.id === d.id
                    ? "#e6f0ff"
                    : "white",
              }}
            >
              {d.startNr} — {pilot?.Vorname} {pilot?.Name}
            </div>
          );
        })}
      </div>

      {/* SCORE */}
      {selectedParticipant && (
        <>
          <h2 style={{ marginTop: 20 }}>
            {selectedParticipant.startNr} —{" "}
            {getPilot(selectedParticipant.pilotId)?.Vorname}{" "}
            {getPilot(selectedParticipant.pilotId)?.Name}
          </h2>

          <button onClick={saveScore}>💾 Opslaan</button>

          {/* GLOBAL */}
          <div style={{ marginTop: 20 }}>
            <label>
              <input
                type="checkbox"
                checked={globalFaults.menselijk}
                onChange={(e) =>
                  setGlobalFaults({
                    ...globalFaults,
                    menselijk: e.target.checked,
                  })
                }
              />{" "}
              Menselijk
            </label>

            <label style={{ marginLeft: 20 }}>
              <input
                type="checkbox"
                checked={globalFaults.kombi}
                onChange={(e) =>
                  setGlobalFaults({
                    ...globalFaults,
                    kombi: e.target.checked,
                  })
                }
              />{" "}
              Kombi
            </label>

            <label style={{ marginLeft: 20 }}>
              <input
                type="checkbox"
                checked={globalFaults.gurtzeug}
                onChange={(e) =>
                  setGlobalFaults({
                    ...globalFaults,
                    gurtzeug: e.target.checked,
                  })
                }
              />{" "}
              Gurtzeug
            </label>
          </div>

          {/* TABEL */}
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: 20,
              fontSize: 14,
            }}
          >
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                <th style={cellLeft}>Onderdeel</th>
                {rondes.map((_, i) => (
                  <th key={i} style={cellCenter}>
                    {i + 1}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {/* SPRONG */}
              <tr>
                <td style={cellLeft}>Sprong uitgevoerd</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      type="checkbox"
                      checked={r.sprong}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].sprong = e.target.checked;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* SCHERM */}
              <tr>
                <td style={cellLeft}>Scherm geopend</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      type="checkbox"
                      checked={r.scherm}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].scherm = e.target.checked;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* VRIJE VAL */}
              <tr>
                <td style={cellLeft}>Vrije val zichtbaar</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      type="checkbox"
                      checked={r.vrijeVal}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].vrijeVal = e.target.checked;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* LANDING */}
              <tr>
                <td style={cellLeft}>Landing (A/P/Z)</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <select
                      value={r.landingType}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].landingType = e.target.value;
                        setRondes(c);
                      }}
                    >
                      <option value="A">A</option>
                      <option value="P">P</option>
                      <option value="Z">Z</option>
                    </select>
                  </td>
                ))}
              </tr>

              {/* LANDING WAARDE */}
              <tr>
                <td style={cellLeft}>Landing waarde</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    {r.landingType === "Z" && (
                      <input
                        type="number"
                        max={500}
                        value={r.landingWaarde || 0}
                        onChange={(e) => {
                          const c = [...rondes];
                          c[i].landingWaarde = Number(e.target.value);
                          setRondes(c);
                        }}
                      />
                    )}
                  </td>
                ))}
              </tr>

              {/* FREMD */}
              <tr>
                <td style={cellLeft}>Fremd</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      type="checkbox"
                      checked={r.fremd}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].fremd = e.target.checked;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* KREIS */}
              <tr>
                <td style={cellLeft}>Kreis</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      type="checkbox"
                      checked={r.kreis}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].kreis = e.target.checked;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* SLEPER */}
              <tr>
                <td style={cellLeft}>Sleper (ID)</td>
                {rondes.map((r, i) => (
                  <td key={i} style={cellCenter}>
                    <input
                      value={r.sleperId || ""}
                      onChange={(e) => {
                        const c = [...rondes];
                        c[i].sleperId = e.target.value;
                        setRondes(c);
                      }}
                    />
                  </td>
                ))}
              </tr>

              {/* SCORE */}
              <tr style={{ background: "#fafafa", fontWeight: "bold" }}>
                <td style={cellLeft}>Ronde score</td>
                {rondeScores.map((s, i) => (
                  <td key={i} style={cellCenter}>
                    {s}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>

          <h2 style={{ marginTop: 20 }}>Totaal: {totaal}</h2>
        </>
      )}
    </main>
  );
}