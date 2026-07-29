import { useEffect, useState } from "react";
import api, { assetUrl } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

const REJECT_REASONS = [
  { value: "blurry", label: "Blurry" },
  { value: "face_obscured", label: "Face obscured" },
  { value: "incorrect_crop", label: "Incorrect crop" },
  { value: "wrong_person", label: "Wrong person" },
  { value: "other", label: "Other" }
];

const OperationsDashboard = () => {
  const { user, logout } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [students, setStudents] = useState([]);
  const [college, setCollege] = useState("");
  const [status, setStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [exportCount, setExportCount] = useState(null);

  const loadColleges = async () => {
    const { data } = await api.get("/colleges");
    setColleges(data.colleges);
  };

  const loadStudents = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/students", {
        params: {
          college: college || undefined,
          status: status || undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          q: q || undefined
        }
      });
      setStudents(data.students);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadColleges();
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const approve = async (id) => {
    await api.patch(`/students/${id}/approve`);
    loadStudents();
  };

  const reject = async (id) => {
    const reason = window.prompt(
      `Rejection reason (${REJECT_REASONS.map((r) => r.value).join(" / ")}):`,
      "blurry"
    );
    if (!reason) return;
    if (!REJECT_REASONS.some((r) => r.value === reason)) {
      alert("Invalid reason.");
      return;
    }
    const note = window.prompt("Optional note:") || undefined;
    const email = window.prompt("Student email (optional, for notification):") || undefined;
    try {
      const { data } = await api.patch(`/students/${id}/reject`, { reason, note, email });
      setMsg(`Rejected. Resubmission link: ${data.resubmitUrl}`);
      loadStudents();
    } catch (err) {
      setMsg(err.response?.data?.message || "Rejection failed.");
    }
  };

  const markDelivered = async (id) => {
    await api.patch(`/students/${id}/deliver`);
    loadStudents();
  };

  const previewExport = async () => {
    const { data } = await api.get("/export/preview", {
      params: { college: college || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }
    });
    setExportCount(data.count);
  };

  const downloadExport = async () => {
    const res = await api.get("/export/batch", {
      params: { college: college || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined },
      responseType: "blob"
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = `print-batch-${Date.now()}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setMsg("Batch exported and marked as printed.");
    loadStudents();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold">Khadamat Operations</h1>
          <p className="text-sm text-gray-600">Logged in as {user?.name}</p>
        </div>
        <button onClick={logout} className="text-sm text-red-600 underline">
          Log out
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mb-4">
        <select value={college} onChange={(e) => setCollege(e.target.value)} className="border rounded p-2 text-sm">
          <option value="">All colleges</option>
          {colleges.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded p-2 text-sm">
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="printed">Printed</option>
          <option value="delivered">Delivered</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="border rounded p-2 text-sm" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="border rounded p-2 text-sm" />
        <input
          placeholder="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadStudents()}
          className="border rounded p-2 text-sm"
        />
        <button onClick={loadStudents} className="bg-gray-800 text-white rounded text-sm">
          Filter
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <button onClick={previewExport} className="bg-white border px-4 py-2 rounded text-sm">
          Preview approved batch
        </button>
        <button onClick={downloadExport} className="bg-green-600 text-white px-4 py-2 rounded text-sm">
          Export &amp; mark printed (ZIP)
        </button>
        {exportCount !== null && <span className="text-sm self-center">{exportCount} record(s) eligible</span>}
      </div>

      {msg && <p className="text-sm text-blue-700 mb-2 break-all">{msg}</p>}

      <div className="bg-white rounded shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Photo</th>
              <th className="p-3">Name</th>
              <th className="p-3">Student ID</th>
              <th className="p-3">College</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            )}
            {!loading &&
              students.map((s) => (
                <tr key={s._id} className="border-t">
                  <td className="p-3">
                    <img src={assetUrl(s.photoUrl)} alt={s.fullNameEn} className="w-10 h-14 object-cover rounded" />
                  </td>
                  <td className="p-3">{s.fullNameEn}</td>
                  <td className="p-3">{s.studentId}</td>
                  <td className="p-3">{s.college?.name}</td>
                  <td className="p-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="p-3 space-x-2">
                    {s.status === "submitted" && (
                      <>
                        <button onClick={() => approve(s._id)} className="text-xs text-blue-700 underline">
                          Approve
                        </button>
                        <button onClick={() => reject(s._id)} className="text-xs text-red-700 underline">
                          Reject
                        </button>
                      </>
                    )}
                    {s.status === "printed" && (
                      <button onClick={() => markDelivered(s._id)} className="text-xs text-green-700 underline">
                        Mark delivered
                      </button>
                    )}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OperationsDashboard;
