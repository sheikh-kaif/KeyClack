import { useRef, useState } from "react";
import { play, useLineSound } from "./sound.js";

const PASSAGES = [
  "The old library closed at nine, but the lamp near the window stayed lit. A young writer sat there, turning pages and making notes. She had promised herself one chapter before midnight, and she intended to keep that promise.",
  "Good habits are built slowly. A few minutes of careful practice each morning will do more for your speed than one long session every week. Keep your wrists relaxed, look ahead at the next word, and let accuracy lead the way.",
  "When the train pulled out of the station, the city began to fade into fields of mustard and wheat. Ravi opened his notebook, checked the time (6:45), and wrote down three things he wanted to remember about home.",
  "Every machine has its own voice. The typewriter clicks, rings, and clatters as if it were thinking aloud. Perhaps that is why so many authors loved it: each word made a sound, and each page felt earned.",
];
const pick = (not) => { let t; do t = PASSAGES[Math.floor(Math.random() * PASSAGES.length)]; while (t === not); return t; };

export default function Freestyle({ volume, onSubmit }) {
  const [text, setText] = useState(() => pick());
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState(null);
  const start = useRef(0), end = useRef(0), keys = useRef({ total: 0, right: 0 }), box = useRef(null);

  const paper = useLineSound(typed, volume);

  function onType(e) {
    const value = e.target.value.slice(0, text.length);
    if (result || value === typed) return;
    end.current = Date.now();
    start.current ||= end.current;
    if (value.length < typed.length) play("back", volume);
    else {
      const n = value.length - 1;
      keys.current.total++;
      if (value[n] === text[n]) keys.current.right++;
      play(value[n] === " " ? "space" : "key", volume);
    }
    setTyped(value);
  }
  function submit() {
    const minutes = Math.max(end.current - start.current, 1000) / 60000;
    const correct = [...typed].filter((ch, n) => ch === text[n]).length;
    const r = {
      wpm: Math.min(300, Math.round(correct / 5 / minutes)),
      accuracy: Math.round((keys.current.right / keys.current.total) * 100),
    };
    setResult(r);
    play("bell", volume);
    onSubmit({ ...r, ranked: typed.length === text.length });
  }
  function reset(next = text) {
    setText(next); setTyped(""); setResult(null);
    start.current = 0; keys.current = { total: 0, right: 0 };
    setTimeout(() => box.current?.focus());
  }

  return (
    <>
      <a href="#">Back to chapters</a>
      <h2>Freestyle</h2>
      <p>Type the passage, then press Submit.</p>
      <section className="paper" onClick={() => box.current.focus()}>
        <textarea ref={box} value={typed} onChange={onType} autoFocus aria-label={"Type this: " + text}
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck="false"
          onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}
          onSelect={(e) => e.target.setSelectionRange(typed.length, typed.length)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} />
        <p ref={paper}>{[...text].map((ch, n) => (
          <span key={n} className={(n < typed.length ? (typed[n] === ch ? "ok" : "bad") : "") + (n === typed.length ? " caret" : "")}>{ch}</span>
        ))}</p>
      </section>
      <div className="bar">
        <strong>{result ? `${result.wpm} WPM, ${result.accuracy}% accuracy.` : `${typed.length} of ${text.length} characters`}</strong>
        {!result && <button onClick={submit} disabled={typed.length < 20}>Submit</button>}
        <button onClick={() => reset()}>Restart</button>
        <button onClick={() => reset(pick(text))}>New passage</button>
      </div>
    </>
  );
}
