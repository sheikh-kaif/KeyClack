import { useEffect, useState } from "react";
import Auth from "./Auth.jsx";
import Practice from "./Practice.jsx";
import Leaderboard from "./Leaderboard.jsx";
import { medalFor } from "./medals.js";
import Freestyle from "./Freestyle.jsx";
import { CHAPTERS } from "./lessons.js";

const read = (key, fallback) => JSON.parse(localStorage.getItem(key) || fallback);

async function api(path, token, body) {
  const res = await fetch("/api/" + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ error: "Cannot reach the server." }));
  if (!res.ok) throw Object.assign(new Error(data.error), { status: res.status });
  return data;
}

export default function App() {
  const [user, setUser] = useState(() => read("user", "null"));
  const [hash, setHash] = useState(location.hash.slice(1)); // "", login, signup, profile, practice/N
  const [volume, setVolume] = useState(() => Number(localStorage.getItem("volume") ?? 0.7));
  useEffect(() => { localStorage.setItem("volume", volume); }, [volume]);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem("theme", theme); }, [theme]);
  const [history, setHistory] = useState([]);
  const [done, setDone] = useState([]);
  const [unlocked, setUnlocked] = useState([]);
  const [error, setError] = useState("");
  const doneKey = "done:" + (user?.username || "guest");

  useEffect(() => {
    const change = () => { setHash(location.hash.slice(1)); setError(""); scrollTo(0, 0); };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  useEffect(() => { setDone(read(doneKey, "[]")); }, [doneKey]);

  const logout = () => { localStorage.removeItem("user"); setUser(null); setHistory([]); location.hash = ""; };
  const fail = (e) => { if (e.status === 401) { logout(); location.hash = "login"; } else setError(e.message); };
  useEffect(() => { if (user) api("results", user.token).then(setHistory).catch(fail); }, [user]);

  useEffect(() => {
    if (!unlocked.length) return;
    const timer = setTimeout(() => setUnlocked([]), 6000);
    return () => clearTimeout(timer);
  }, [unlocked]);
  const chaptersDone = (ids) => CHAPTERS.filter((ch, c) => ch.items.every((_, i) => ids.includes(c + "-" + i))).length;

  function signedIn(u) {
    localStorage.setItem("user", JSON.stringify(u));
    setUser(u); location.hash = "";
  }
  async function finish(id, r) {
    let ids = done;
    if (id && r.accuracy >= 90 && !done.includes(id)) {
      const all = [...done, id];
      ids = all;
      setDone(all); localStorage.setItem(doneKey, JSON.stringify(all));
    }
    const medal = medalFor(chaptersDone(ids));
    if (medal && medal !== medalFor(chaptersDone(done))) setUnlocked([{ icon: medal.icon, name: medal.name + " medal" }]);
    if (user) try { const saved = await api("results", user.token, r); setHistory((h) => [saved, ...h].slice(0, 10)); }
      catch (e) { fail(e); }
  }

  const passed = (ch, c) => ch.items.filter((_, i) => done.includes(c + "-" + i)).length;
  const completed = CHAPTERS.filter((ch, c) => passed(ch, c) === ch.items.length).length;
  const number = hash.startsWith("practice/") ? Number(hash.split("/")[1]) : -1;
  let page;

  if (!user) {
    const mode = hash === "signup" ? "signup" : "login";
    page = <Auth key={mode} mode={mode} volume={volume} onDone={signedIn} />;
  } else if (CHAPTERS[number]) {
    page = <Practice key={number} c={number} volume={volume} done={done} onFinish={finish} />;
  } else if (hash === "leaderboard") {
    page = <Leaderboard user={user} />;
  } else if (hash === "freestyle") {
    page = <Freestyle volume={volume} onSubmit={(r) => finish(null, r)} />;
  } else if (hash === "profile") {
    page = (
      <>
        <a href="#">Back to chapters</a>
        <h2>{user.username}</h2>
        <p>Chapters completed: {completed} of {CHAPTERS.length}</p>
        {medalFor(completed) && <p>Your medal: {medalFor(completed).icon} {medalFor(completed).name}</p>}
        {history.length ? (
          <table>
            <caption>Your last {history.length} runs. Best of these: {Math.max(...history.map((h) => h.wpm))} WPM</caption>
            <thead><tr><th>Date</th><th>WPM</th><th>Accuracy</th></tr></thead>
            <tbody>{history.map((h) => <tr key={h._id}><td>{new Date(h.createdAt).toLocaleString()}</td><td>{h.wpm}</td><td>{h.accuracy == null ? "Freestyle" : h.accuracy + "%"}</td></tr>)}</tbody>
          </table>
        ) : <p>No runs yet. Finish an exercise to see your speed here.</p>}
        <button onClick={logout}>Log out</button>
      </>
    );
  } else {
    const current = CHAPTERS.findIndex((ch, c) => passed(ch, c) < ch.items.length);
    const groups = [["Start here", 0, 4], ["All the letters", 4, 8], ["Become fluent", 8, CHAPTERS.length]];
    page = (
      <div className="home">
        <h2>Hi {user.username}, what would you like to practise?</h2>
        <p>You have completed {completed} of {CHAPTERS.length} chapters.</p>
        {current >= 0 && <a className="primary" href={"#practice/" + current}>Continue: {CHAPTERS[current].title}</a>}
        {groups.map(([name, from, to]) => (
          <section key={name}>
            <h3>{name}</h3>
            {CHAPTERS.slice(from, to).map((ch, n) => {
              const c = from + n, count = passed(ch, c);
              return (
                <a key={ch.title} className={c === current ? "row current" : "row"} href={"#practice/" + c}>
                  <b>{c + 1}</b>
                  <span><strong>{ch.title}</strong><small>{ch.tip}</small></span>
                  <em>{count === ch.items.length ? "✓ Completed" : count ? `${count} of ${ch.items.length} done` : "Not started"}</em>
                </a>
              );
            })}
          </section>
        ))}
        <section>
          <h3>For confident typists</h3>
          <a className="row" href="#freestyle">
            <b>★</b>
            <span><strong>Freestyle</strong><small>Type a longer passage and submit it to see your speed.</small></span>
          </a>
        </section>
      </div>
    );
  }

  return (
    <>
      <header>
        <h1><a href="#"><img className="logo" src="/logo.svg" alt="" />KeyClack</a></h1>
        <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☀️ Light" : "🌙 Dark"}</button>
        <label>Sound <input type="range" min="0" max="1" step="0.1" value={volume} onChange={(e) => setVolume(+e.target.value)} /></label>
        {user && <a href="#leaderboard">Leaderboard</a>}
        {user && medalFor(completed) && (
          <a href="#profile" title={medalFor(completed).name + " medal"}>{medalFor(completed).icon} {medalFor(completed).name}</a>
        )}
        {user ? <a className="avatar" href="#profile" aria-label="Your profile" title="Your profile">{user.username[0].toUpperCase()}</a>
              : <><a href="#login">Log in</a><a href="#signup">Sign up</a></>}
      </header>
      <main>
      {error && <p role="alert">{error}</p>}
      {page}
      {unlocked.length > 0 && (
        <div className="toast" role="status">
          {unlocked.map((b) => <p key={b.name}>{b.icon} New: <strong>{b.name}</strong></p>)}
        </div>
      )}
      </main>
    </>
  );
}
