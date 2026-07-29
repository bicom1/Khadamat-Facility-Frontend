import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import RosterUpload from "../components/RosterUpload";

const SuperAdminDashboard = () => {
  const { user, logout } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const [rosterCollegeId, setRosterCollegeId] = useState(null);

  const [newCollege, setNewCollege] = useState({ name: "", verificationMode: "roster", bilingualForm: false });
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "university_admin", college: "" });

  const loadColleges = async () => {
    const { data } = await api.get("/colleges");
    setColleges(data.colleges);
  };
  const loadUsers = async () => {
    const { data } = await api.get("/users");
    setUsers(data.users);
  };

  useEffect(() => {
    loadColleges();
    loadUsers();
  }, []);

  const createCollege = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/colleges", newCollege);
      setMsg(`College created. Submission link: ${data.submissionUrl}`);
      setNewCollege({ name: "", verificationMode: "roster", bilingualForm: false });
      loadColleges();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to create college.");
    }
  };

  const regenerateLink = async (id) => {
    const { data } = await api.post(`/colleges/${id}/regenerate-link`);
    setMsg(`New link: ${data.submissionUrl}`);
    loadColleges();
  };

  const toggleActive = async (c) => {
    await api.put(`/colleges/${c._id}`, { isActive: !c.isActive });
    loadColleges();
  };

  const createUser = async (e) => {
    e.preventDefault();
    try {
      await api.post("/users", {
        ...newUser,
        college: newUser.role === "university_admin" ? newUser.college : undefined
      });
      setMsg("User created.");
      setNewUser({ name: "", email: "", password: "", role: "university_admin", college: "" });
      loadUsers();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed to create user.");
    }
  };

  const toggleUserActive = async (u) => {
    await api.patch(`/users/${u._id}`, { isActive: !u.isActive });
    loadUsers();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Khadamat Super Admin</h1>
          <p className="text-sm text-gray-600">Logged in as {user?.name}</p>
        </div>
        <button onClick={logout} className="text-sm text-red-600 underline">
          Log out
        </button>
      </div>

      {msg && <p className="text-sm text-blue-700 break-all bg-blue-50 p-2 rounded">{msg}</p>}

      {/* Colleges */}
      <section className="bg-white rounded shadow p-4">
        <h2 className="font-semibold mb-3">Colleges</h2>
        <form onSubmit={createCollege} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="College name"
            value={newCollege.name}
            onChange={(e) => setNewCollege({ ...newCollege, name: e.target.value })}
            required
            className="border rounded p-2 text-sm"
          />
          <select
            value={newCollege.verificationMode}
            onChange={(e) => setNewCollege({ ...newCollege, verificationMode: e.target.value })}
            className="border rounded p-2 text-sm"
          >
            <option value="roster">Roster validation</option>
            <option value="open">Open submission</option>
            <option value="otp">OTP verification</option>
          </select>
          <label className="flex items-center gap-1 text-sm">
            <input
              type="checkbox"
              checked={newCollege.bilingualForm}
              onChange={(e) => setNewCollege({ ...newCollege, bilingualForm: e.target.checked })}
            />
            Bilingual (EN/AR)
          </label>
          <button className="bg-blue-600 text-white px-4 rounded text-sm">Create college</button>
        </form>

        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Verification</th>
              <th className="p-2">Active</th>
              <th className="p-2">Submission link</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {colleges.map((c) => (
              <tr key={c._id} className="border-t">
                <td className="p-2">{c.name}</td>
                <td className="p-2">{c.verificationMode}</td>
                <td className="p-2">{c.isActive ? "Yes" : "No"}</td>
                <td className="p-2 text-xs break-all">{c.submissionUrl}</td>
                <td className="p-2 space-x-2">
                  <button onClick={() => regenerateLink(c._id)} className="text-xs text-blue-700 underline">
                    Regenerate link
                  </button>
                  <button onClick={() => toggleActive(c)} className="text-xs text-orange-700 underline">
                    {c.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    onClick={() => setRosterCollegeId(rosterCollegeId === c._id ? null : c._id)}
                    className="text-xs text-purple-700 underline"
                  >
                    {rosterCollegeId === c._id ? "Close roster" : "Upload roster"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rosterCollegeId && (
          <div className="mt-4 border-t pt-4">
            <RosterUpload collegeId={rosterCollegeId} onDone={loadColleges} />
          </div>
        )}
      </section>

      {/* Users */}
      <section className="bg-white rounded shadow p-4">
        <h2 className="font-semibold mb-3">Users</h2>
        <form onSubmit={createUser} className="flex flex-wrap gap-2 mb-4">
          <input
            placeholder="Name"
            value={newUser.name}
            onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            required
            className="border rounded p-2 text-sm"
          />
          <input
            placeholder="Email"
            type="email"
            value={newUser.email}
            onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            required
            className="border rounded p-2 text-sm"
          />
          <input
            placeholder="Password"
            type="password"
            value={newUser.password}
            onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            required
            className="border rounded p-2 text-sm"
          />
          <select
            value={newUser.role}
            onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
            className="border rounded p-2 text-sm"
          >
            <option value="university_admin">University Admin</option>
            <option value="ops">Khadamat Operations</option>
            <option value="super_admin">Super Admin</option>
          </select>
          {newUser.role === "university_admin" && (
            <select
              value={newUser.college}
              onChange={(e) => setNewUser({ ...newUser, college: e.target.value })}
              required
              className="border rounded p-2 text-sm"
            >
              <option value="">Select college</option>
              {colleges.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <button className="bg-blue-600 text-white px-4 rounded text-sm">Create user</button>
        </form>

        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Email</th>
              <th className="p-2">Role</th>
              <th className="p-2">College</th>
              <th className="p-2">Active</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.email}</td>
                <td className="p-2">{u.role}</td>
                <td className="p-2">{u.college?.name || "-"}</td>
                <td className="p-2">{u.isActive ? "Yes" : "No"}</td>
                <td className="p-2">
                  <button onClick={() => toggleUserActive(u)} className="text-xs text-orange-700 underline">
                    {u.isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
