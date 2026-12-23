import { useRef, useState } from "react";
import { play, useLineSound } from "./sound.js";
import Keyboard from "./Keyboard.jsx";
import { CHAPTERS } from "./lessons.js";

export default function Practice({ c, volume, done, onFinish }) {
  const chapter = CHAPTERS[c];
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState(null);
  const start = useRef(0), keys = useRef({ total: 0, right: 0 }), box = useRef(null);
  const text = chapter.items[i];
  const paper = useLineSound(typed, volume);

  function reset(index = i) {
    setI(index); setTyped(""); setResult(null);
    keys.current = { total: 0, right: 0 }; start.current = 0;
    setTimeout(() => box.current?.focus());
  }
  function next() {
    play("return", volume);
    const missing = chapter.items.findIndex((_, n) => !done.includes(c + "-" + n));
    if (i + 1 < chapter.items.length) reset(i + 1);
    else if (missing >= 0) reset(missing); // go back to an exercise not yet passed
    else location.hash = c + 1 < CHAPTERS.length ? "practice/" + (c + 1) : "";
  }
  function onType(e) {
    const value = e.target.value.slice(0, text.length);
    if (result || value === typed) return;
    start.current ||= Date.now();
    if (value.length < typed.length) play("back", volume);
    else {
      const n = value.length - 1;
      keys.current.total++;
      if (value[n] === text[n]) keys.current.right++;
      play(value[n] === " " ? "space" : "key", volume);
    }
    setTyped(value);
    if (value.length < text.length) return;
    setTimeout(() => play("bell", volume), 120);
    const minutes = Math.max(Date.now() - start.current, 1000) / 60000;
    const correct = [...value].filter((ch, n) => ch === text[n]).length;
    const r = {
      wpm: Math.min(300, Math.round(correct / 5 / minutes)),
      accuracy: Math.round((keys.current.right / keys.current.total) * 100),
    };
    setResult(r);
    onFinish(c + "-" + i, r);
  }

  return (
    <>
      <a href="#">Back to chapters</a>
      <h2>{c + 1}. {chapter.title}</h2>
      <p>Exercise {i + 1} of {chapter.items.length}. {chapter.tip}</p>
      <div className="bar">
        {chapter.items.map((_, n) => (
          <button key={n} aria-current={n === i} onClick={() => reset(n)}>
            {n + 1} {done.includes(c + "-" + n) ? "✓ Passed" : "Not passed"}
          </button>
        ))}
      </div>
      <section className="paper" onClick={() => box.current.focus()}>
        <textarea ref={box} value={typed} onChange={onType} autoFocus aria-label={"Type this: " + text}
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck="false"
          onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()}
          onSelect={(e) => e.target.setSelectionRange(typed.length, typed.length)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), result && (result.accuracy >= 90 ? next() : reset()))} />
        <p ref={paper}>{[...text].map((ch, n) => (
          <span key={n} className={(n < typed.length ? (typed[n] === ch ? "ok" : "bad") : "") + (n === typed.length ? " caret" : "")}>{ch}</span>
        ))}</p>
      </section>
      <div className="bar">
        <strong>{result ? `${result.wpm} WPM, ${result.accuracy}% accuracy. ${result.accuracy >= 90 ? "Well done! Press Enter to continue." : "Aim for 90%. Press Enter to try again."}` : "Start typing."}</strong>
        <button onClick={() => reset()}>Restart</button>
        <button onClick={next}>Next</button>
      </div>
      <Keyboard next={result ? "" : text[typed.length]} />
    </>
  );
}
