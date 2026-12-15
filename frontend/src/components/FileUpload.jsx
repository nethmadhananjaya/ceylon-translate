import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { PDFDocument } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [reset, setReset] = useState(0);
  const translate = async () => {
    if (!file) return toast.error("Choose a file first");
    const data = new FormData();
    data.append("file", file);
    setBusy(true);
    try {
      const res = await axios.post("http://localhost:3017/api/translate-pdf", data);
      setText(res.data.data);
      toast.success("Translated");
    } catch { toast.error("Translation failed. Check the file and your Google key."); }
    setBusy(false);
  };
  const clear = () => { setFile(null); setText(""); setReset(reset + 1); toast.info("Cleared"); };
  const download = async () => {
    try {
      const pdf = await PDFDocument.create();
      pdf.registerFontkit(fontkit);
      const font = await pdf.embedFont(await (await fetch("/fonts/NotoSansSinhala-Regular.ttf")).arrayBuffer());
      let page = pdf.addPage(), y = 790;
      const put = (line) => {
        if (y < 40) { page = pdf.addPage(); y = 790; }
        page.drawText(line, { x: 40, y, size: 12, font });
        y -= 20;
      };
      for (const para of text.split(/\r?\n/)) {
        let line = "";
        for (const word of para.split(" ")) {
          if (line && font.widthOfTextAtSize(line + " " + word, 12) > 515) { put(line); line = word; }
          else line = line ? line + " " + word : word;
        }
        put(line);
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([await pdf.save()], { type: "application/pdf" }));
      a.download = "sinhala_text.pdf";
      a.click();
      toast.success("PDF downloaded");
    } catch { toast.error("Could not create the PDF"); }
  };
  return (
    <div className="tool">
      <h1>PDF Translation</h1>
      <div className="pane">
        <input key={reset} type="file" accept=".pdf" onChange={(e) => setFile(e.target.files[0])} />
        <textarea aria-label="Translation" readOnly placeholder="Sinhala translation appears here" value={text} />
      </div>
      <div className="actions">
        <button className="btn-main" onClick={translate} disabled={busy}>{busy ? "Translating…" : "Translate"}</button>
        <button className="btn-plain" onClick={clear} disabled={busy}>Clear</button>
        <button className="btn-plain" onClick={download} disabled={!text}>Download PDF</button>
      </div>
    </div>
  );
}
