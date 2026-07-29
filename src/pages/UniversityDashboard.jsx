import { useEffect, useState } from "react";
import api, { assetUrl } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

const UniversityDashboard = () => {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionMsg, setActionMsg] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/students", { params: { status: status || undefined, q: q || undefined } });
      setStudents(data.students);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const requestResubmission = async (id) => {
    const note = window.prompt("Optional note to include for the student:");
    const email = window.prompt("Student email (optional, for notification):") || undefined;
    try {
      await api.patch(`/students/${id}/request-resubmission`, { note: note || undefined, email });
      setActionMsg("Resubmission requested.");
      load();
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Failed to request resubmission.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-xl font-bold">{user?.college?.name} — Student Records</h1>
          <p className="text-sm text-gray-600">Logged in as {user?.name} (University Admin, read-only)</p>
        </div>
        <button onClick={logout} className="text-sm text-red-600 underline">
          Log out
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <input
          placeholder="Search name or student ID"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          className="border rounded p-2 text-sm flex-1"
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded p-2 text-sm">
          <option value="">All statuses</option>
          <option value="submitted">Submitted</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="printed">Printed</option>
          <option value="delivered">Delivered</option>
        </select>
        <button onClick={load} className="bg-gray-800 text-white px-4 rounded text-sm">
          Search
        </button>
      </div>

      {actionMsg && <p className="text-sm text-blue-700 mb-2">{actionMsg}</p>}

      <div className="bg-white rounded shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-3">Photo</th>
              <th className="p-3">Name</th>
              <th className="p-3">Student ID</th>
              <th className="p-3">Status</th>
              <th className="p-3">Submitted</th>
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
            {!loading && students.length === 0 && (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">
                  No records found.
                </td>
              </tr>
            )}
            {students.map((s) => (
              <tr key={s._id} className="border-t">
                <td className="p-3">
                  <img src={assetUrl(s.photoUrl)} alt={s.fullNameEn} className="w-10 h-14 object-cover rounded" />
                </td>
                <td className="p-3">{s.fullNameEn}</td>
                <td className="p-3">{s.studentId}</td>
                <td className="p-3">
                  <StatusBadge status={s.status} />
                </td>
                <td className="p-3">{new Date(s.createdAt).toLocaleString()}</td>
                <td className="p-3">
                  {s.status !== "rejected" && (
                    <button onClick={() => requestResubmission(s._id)} className="text-xs text-orange-700 underline">
                      Request resubmission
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

export default UniversityDashboard;
