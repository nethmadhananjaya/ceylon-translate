import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";

export default function Speech() {
  const [text, setText] = useState("");
  const [audio, setAudio] = useState("");
  const speak = async () => {
    if (!text.trim()) return toast.error("Enter some text first");
    try {
      await axios.get("http://localhost:3017/api/Text-to-Speech", { params: { text } });
      const audioResponse = await axios.get("http://localhost:3017/api/SpeechFromText?t=" + Date.now(), { responseType: "blob" });
      setAudio(URL.createObjectURL(audioResponse.data));
      toast.success("Audio ready");
    } catch { toast.error("Speech failed. Check your Google key."); }
  };
  return (
    <div className="tool">
      <h1>Text to Speech</h1>
      <div className="pane"><textarea aria-label="Text to read" placeholder="Enter English text" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="actions">
        <button className="btn-main" onClick={speak}>Create audio</button>
        <button className="btn-plain" onClick={() => { setText(""); setAudio(""); toast.info("Cleared"); }}>Clear</button>
      </div>
      {audio && <audio controls autoPlay src={audio} />}
    </div>
  );
}
