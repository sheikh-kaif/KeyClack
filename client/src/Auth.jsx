import { useState } from "react";
import { play } from "./sound.js";

export default function Auth({ mode, volume, onDone }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  function sound(e) {
    const { inputType = "", data } = e.nativeEvent;
    play(inputType.startsWith("delete") ? "back" : data === " " ? "space" : "key", volume);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/" + (signup ? "register" : "login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Cannot reach the server.");
      play("bell", volume);
      onDone(data);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="auth" onSubmit={submit} onInput={sound}>
      <img className="logo big" src="/logo.svg" alt="KeyClack logo" />
      <h2>{signup ? "Create your account" : "Welcome back"}</h2>
      <label>Username
        <input name="username" autoComplete="username" autoFocus required />
      </label>
      <label>Password
        <input name="password" type="password" minLength="8" required autoComplete={signup ? "new-password" : "current-password"} />
      </label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{signup ? "Sign up" : "Log in"}</button>
      <p>
        {signup ? <a href="#login">I already have an account</a> : <a href="#signup">Create a new account</a>}
      </p>
    </form>
  );
}
