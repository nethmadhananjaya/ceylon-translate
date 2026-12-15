import { useState } from "react";
import { toast } from "react-toastify";

export default function Translator() {
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [lang, setLang] = useState("si");
  const [busy, setBusy] = useState(false);
  const translate = async () => {
    if (!text.trim()) return toast.error("Enter some text to translate");
    setBusy(true);
    try {
      const res = await fetch("http://localhost:3017/api/translaterhistory", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token")}` },
        body: JSON.stringify({ userenterdtext: text, translatedtextlanguage: lang, userid: localStorage.getItem("userid") }),
      });
      if (!res.ok) throw new Error();
      setResult((await res.json()).translatedText);
      toast.success("Translated");
    } catch { toast.error("Translation failed. Check the backend terminal and your Google key."); }
    setBusy(false);
  };
  return (
    <div className="tool">
      <h1>Translate</h1>
      <div className="panes">
        <div className="pane"><textarea aria-label="Text to translate" placeholder="Enter text" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <div className="pane">
          <label>To <select value={lang} onChange={(e) => setLang(e.target.value)}><option value="si">Sinhala</option><option value="en">English</option></select></label>
          <textarea aria-label="Translation" readOnly placeholder="Translation appears here" value={result} />
        </div>
      </div>
      <div className="actions">
        <button className="btn-main" onClick={translate} disabled={busy}>{busy ? "Translating…" : "Translate"}</button>
        <button className="btn-plain" onClick={() => { setText(""); setResult(""); toast.info("Cleared"); }}>Clear</button>
      </div>
    </div>
  );
}
