
import { useEffect, useState } from "react";
import axios from "axios";
import { Users, UserPlus, Trash2, RefreshCw } from "lucide-react";

const API = "http://localhost:5000/api/auth";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "Viewer"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadUsers = async () => {
    try {
      const response = await axios.get(`${API}/users`);
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users");
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const createUser = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await axios.post(`${API}/register`, form);
      setMessage("User created successfully!");
      setForm({
        name: "",
        email: "",
        password: "",
        role: "Viewer"
      });
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to create user");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    try {
      await axios.delete(`${API}/users/${id}`);
      setMessage("User deleted successfully");
      loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete user");
    }
  };

  return (
    <div style={{ padding: 20, color: "white" }}>
      <h2><Users size={22} /> User Management</h2>

      {message && <p style={{ color: "#37d69a" }}>{message}</p>}
      {error && <p style={{ color: "#ff7777" }}>{error}</p>}

      <form
        onSubmit={createUser}
        style={{
          background: "#111c2d",
          padding: 20,
          borderRadius: 12,
          display: "grid",
          gap: 12,
          maxWidth: 500
        }}
      >
        <h3><UserPlus size={18} /> Create New User</h3>

        <input
          placeholder="Full name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        <input
          type="password"
          placeholder="Password (minimum 8 characters)"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          minLength={8}
          required
        />

        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="Admin">Admin</option>
          <option value="Engineer">Engineer</option>
          <option value="Operator">Operator</option>
          <option value="Viewer">Viewer</option>
        </select>

        <button type="submit">Create User</button>
      </form>

      <div style={{ marginTop: 25 }}>
        <h3>Registered Users ({users.length})</h3>

        <button onClick={loadUsers}>
          <RefreshCw size={15} /> Refresh
        </button>

        {users.map((user) => (
          <div
            key={user._id}
            style={{
              background: "#111c2d",
              border: "1px solid #26364d",
              padding: 15,
              marginTop: 10,
              borderRadius: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              flexWrap: "wrap"
            }}
          >
            <div>
              <b>{user.name}</b>
              <p>{user.email}</p>
              <span style={{ color: "#45a5ff" }}>{user.role}</span>
            </div>

            <button
              onClick={() => deleteUser(user._id)}
              style={{
                background: "#a83242",
                color: "white",
                padding: 10,
                border: 0,
                borderRadius: 7,
                cursor: "pointer"
              }}
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
