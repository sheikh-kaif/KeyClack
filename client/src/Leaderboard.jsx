import { useEffect, useState } from "react";

export default function Leaderboard({ user }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/leaderboard", { headers: { Authorization: "Bearer " + user.token } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setRows)
      .catch(() => setError("Could not load the leaderboard. Restart the server, or log in again."));
  }, []);

  return (
    <div className="home">
      <a className="back" href="#">Back to chapters</a>
      <h2>Leaderboard</h2>
      <p>Top 10 by best speed. To get ranked, finish a whole Freestyle passage with at least 90% accuracy.</p>
      {error && <p role="alert">{error}</p>}
      {rows?.length === 0 && <p>No scores yet. Be the first!</p>}
      {rows?.map((r, n) => (
        <div key={r.username} className={r.username === user.username ? "row current" : "row"}>
          <b>{n + 1}</b>
          <span><strong>{r.username}{r.username === user.username && " (you)"}</strong><small>{r.accuracy}% accuracy</small></span>
          <em>{r.wpm} WPM</em>
        </div>
      ))}
    </div>
  );
}
