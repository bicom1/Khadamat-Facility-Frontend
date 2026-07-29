import { useState } from "react";
import api from "../api/axios";

// Lets an admin paste a simple CSV (studentId,fullName per line) to populate
// a college's eligible-student roster (Section 9, Q1 option a).
const RosterUpload = ({ collegeId, onDone }) => {
  const [raw, setRaw] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    setStatus("");
    const lines = raw
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      setStatus("Paste at least one row: studentId,fullName");
      return;
    }

    const entries = lines.map((line) => {
      const [studentId, ...rest] = line.split(",");
      return { studentId: studentId.trim(), fullName: rest.join(",").trim() };
    });

    setLoading(true);
    try {
      const { data } = await api.post(`/colleges/${collegeId}/roster`, { entries });
      setStatus(`Uploaded ${data.count} roster entries.`);
      setRaw("");
      if (onDone) onDone();
    } catch (err) {
      setStatus(err.response?.data?.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm text-gray-600">
        Paste one student per line: <code>studentId,Full Name</code>
      </p>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={6}
        placeholder={"20231001,John Smith\n20231002,Jane Doe"}
        className="w-full border rounded p-2 text-sm font-mono"
      />
      <button
        onClick={handleUpload}
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload roster"}
      </button>
      {status && <p className="text-sm text-gray-700">{status}</p>}
    </div>
  );
};

export default RosterUpload;
