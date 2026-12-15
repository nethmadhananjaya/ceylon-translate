import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";


export default function ImageText() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(0);
  const translate = async () => {
    if (!file) return toast.error("Choose a file first");
    const data = new FormData();
    data.append("image", file);
    setBusy(true);
    try {
      const res = await axios.post("http://localhost:3017/upload", data);
      setText(res.data.text);
      toast.success("Translated");
    } catch { toast.error("Translation failed. Check the file and your Google key."); }
    setBusy(false);
  };
  const clear = () => { setFile(null); setText(""); setReset(reset + 1); toast.info("Cleared"); };
  return (
    <div className="tool">
      <h1>Image Translation</h1>
      <div className="pane">
        <input key={reset} type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
        <textarea aria-label="Translation" readOnly placeholder="Sinhala translation appears here" value={text} />
      </div>
      <div className="actions">
        <button className="btn-main" onClick={translate} disabled={busy}>{busy ? "Translating…" : "Translate"}</button>
        <button className="btn-plain" onClick={clear} disabled={busy}>Clear</button>
      </div>
    </div>
  );
}
