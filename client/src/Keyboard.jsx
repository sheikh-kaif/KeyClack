const ROWS = ["1234567890-=", "qwertyuiop", "asdfghjkl;'", "zxcvbnm,./"];
const SHIFTED = { "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "&": "7", "(": "9", ")": "0", ":": ";", '"': "'", "?": "/" };
const FINGERS = [["left little", "1qaz"], ["left ring", "2wsx"], ["left middle", "3edc"], ["left index", "45rtfgvb"],
  ["right index", "67yuhjnm"], ["right middle", "8ik,"], ["right ring", "9ol."], ["right little", "0p;/-='"]];

export default function Keyboard({ next = "" }) {
  const key = SHIFTED[next] || next.toLowerCase();
  const shift = !!SHIFTED[next] || /[A-Z]/.test(next);
  const finger = key === " " ? "thumb" : FINGERS.find(([, keys]) => key && keys.includes(key))?.[0] + " finger";
  return (
    <div className="keyboard">
      <p>{next && `Press ${next === " " ? "Space" : next.toUpperCase()} with your ${finger}${shift ? ", while holding Shift" : ""}.`}</p>
      {ROWS.map((row, r) => (
        <div key={r}>
          {r === 3 && <kbd className={shift ? "on wide" : "wide"}>Shift</kbd>}
          {[...row].map((k) => <kbd key={k} className={k === key ? "on" : ""}>{k.toUpperCase()}</kbd>)}
        </div>
      ))}
      <div><kbd className={key === " " ? "on space" : "space"}>Space</kbd></div>
    </div>
  );
}
