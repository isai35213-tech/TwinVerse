
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Thermometer,
  Trash2,
  Users,
  Waves,
  X,
  Gauge,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import DigitalTwin from "./DigitalTwin";

const API_URL = "http://localhost:5000/api";
const MACHINE_URL = `${API_URL}/machines`;

const permissions = {
  Admin: ["view", "add", "edit", "delete", "users"],
  Engineer: ["view", "add", "edit"],
  Operator: ["view"],
  Viewer: ["view"],
};

const emptyForm = {
  machineId: "",
  machineName: "",
  machineType: "",
  location: "",
  temperature: "",
  vibration: "",
  pressure: "",
  status: "Running",
};

const getId = (machine) => machine._id || machine.id || machine.machineId;

const getStatusColor = (status) => {
  const value = String(status || "").toLowerCase();
  if (value === "running") return "#22c55e";
  if (value === "maintenance") return "#f59e0b";
  return "#ef4444";
};

function StatCard({ icon: Icon, title, value, subtitle, color }) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIcon, color, background: `${color}20` }}>
        <Icon size={23} />
      </div>
      <div style={styles.statTitle}>{title}</div>
      <div style={styles.statValue}>{value}</div>
      <div style={styles.statSubtitle}>{subtitle}</div>
    </div>
  );
}

export default function App({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingMachine, setEditingMachine] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");

  const role = user?.role || "Viewer";
  const allowed = permissions[role] || permissions.Viewer;

  const can = (permission) => allowed.includes(permission);

  const authConfig = useCallback(() => {
    const token = localStorage.getItem("twinverse_token");
    return token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : {};
  }, []);

  const fetchMachines = useCallback(async () => {
    try {
      setError("");
      const response = await axios.get(MACHINE_URL, authConfig());

      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data.machines)
        ? data.machines
        : [];

      setMachines(list);
    } catch (err) {
      console.error("Machine API error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load machines. Check backend and login."
      );
    } finally {
      setLoading(false);
    }
  }, [authConfig]);

  useEffect(() => {
    fetchMachines();
    const timer = setInterval(fetchMachines, 5000);
    return () => clearInterval(timer);
  }, [fetchMachines]);

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError("");

    try {
      const response = await axios.get(`${API_URL}/auth/users`, authConfig());
      const data = response.data;
      setUsers(Array.isArray(data) ? data : data.users || []);
    } catch (err) {
      setUsersError(
        err.response?.data?.message ||
          "Unable to load users. Check your Admin permissions and API route."
      );
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "Users" && can("users")) {
      fetchUsers();
    }
  }, [activeTab]);

  const filteredMachines = useMemo(() => {
    const term = search.toLowerCase().trim();
    if (!term) return machines;

    return machines.filter((machine) =>
      [
        machine.machineName,
        machine.machineId,
        machine.machineType,
        machine.location,
        machine.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [machines, search]);

  const stats = useMemo(() => {
    const total = machines.length;
    const running = machines.filter(
      (m) => String(m.status).toLowerCase() === "running"
    ).length;
    const stopped = machines.filter(
      (m) => String(m.status).toLowerCase() === "stopped"
    ).length;
    const maintenance = machines.filter(
      (m) => String(m.status).toLowerCase() === "maintenance"
    ).length;

    const avg = (key) =>
      total
        ? (
            machines.reduce((sum, m) => sum + Number(m[key] || 0), 0) /
            total
          ).toFixed(1)
        : "0.0";

    return {
      total,
      running,
      stopped,
      maintenance,
      avgTemperature: avg("temperature"),
      avgVibration: avg("vibration"),
      avgPressure: avg("pressure"),
    };
  }, [machines]);

  const alerts = useMemo(() => {
    const result = [];

    machines.forEach((machine) => {
      const name = machine.machineName || machine.machineId || "Machine";

      if (Number(machine.temperature) > 80) {
        result.push({
          id: `${getId(machine)}-temp`,
          name,
          message: `High temperature: ${machine.temperature}°C`,
          severity: "Critical",
        });
      }

      if (Number(machine.vibration) > 5) {
        result.push({
          id: `${getId(machine)}-vibration`,
          name,
          message: `High vibration: ${machine.vibration}`,
          severity: "Warning",
        });
      }

      if (Number(machine.pressure) > 8) {
        result.push({
          id: `${getId(machine)}-pressure`,
          name,
          message: `High pressure: ${machine.pressure}`,
          severity: "Warning",
        });
      }

      if (String(machine.status).toLowerCase() === "stopped") {
        result.push({
          id: `${getId(machine)}-stopped`,
          name,
          message: "Machine is stopped",
          severity: "Critical",
        });
      }
    });

    return result;
  }, [machines]);

  const chartData = machines.map((machine) => ({
    name: machine.machineName || machine.machineId || "Machine",
    temperature: Number(machine.temperature || 0),
    vibration: Number(machine.vibration || 0),
    pressure: Number(machine.pressure || 0),
  }));

  const openAddForm = () => {
    setEditingMachine(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (machine) => {
    setEditingMachine(machine);
    setForm({
      machineId: machine.machineId || "",
      machineName: machine.machineName || "",
      machineType: machine.machineType || "",
      location: machine.location || "",
      temperature: machine.temperature ?? "",
      vibration: machine.vibration ?? "",
      pressure: machine.pressure ?? "",
      status: machine.status || "Running",
    });
    setShowForm(true);
  };

  const saveMachine = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      temperature: Number(form.temperature),
      vibration: Number(form.vibration),
      pressure: Number(form.pressure),
    };

    try {
      if (editingMachine) {
        await axios.put(
          `${MACHINE_URL}/${getId(editingMachine)}`,
          payload,
          authConfig()
        );
      } else {
        await axios.post(MACHINE_URL, payload, authConfig());
      }

      setShowForm(false);
      setEditingMachine(null);
      setForm(emptyForm);
      await fetchMachines();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save machine details."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteMachine = async (machine) => {
    const name = machine.machineName || machine.machineId || "this machine";
    if (!window.confirm(`Delete ${name}?`)) return;

    try {
      await axios.delete(`${MACHINE_URL}/${getId(machine)}`, authConfig());
      await fetchMachines();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete machine."
      );
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`${API_URL}/auth/users/${userId}`, authConfig());
      await fetchUsers();
    } catch (err) {
      setUsersError(
        err.response?.data?.message || "Unable to delete user."
      );
    }
  };

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Machines", icon: Cpu },
    { name: "Digital Twin", icon: RotateCcw },
    { name: "Analytics", icon: BarChart3 },
    { name: "Alerts", icon: Bell },
    ...(can("users") ? [{ name: "Users", icon: Users }] : []),
  ];

  const pageTitle = activeTab === "Users" ? "User Management" : activeTab;

  return (
    <div style={styles.app}>
      <aside
        style={{
          ...styles.sidebar,
          width: sidebarOpen ? 245 : 76,
        }}
      >
        <div style={styles.brand}>
          <div style={styles.brandIcon}>
            <Activity size={23} />
          </div>
          {sidebarOpen && (
            <div>
              <div style={styles.brandName}>TwinVerse</div>
              <div style={styles.brandCaption}>INDUSTRIAL MONITORING</div>
            </div>
          )}
        </div>

        <div style={styles.navLabel}>
          {sidebarOpen ? "MAIN MENU" : "MENU"}
        </div>

        <nav style={styles.nav}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActiveTab(item.name)}
                title={item.name}
                style={{
                  ...styles.navButton,
                  ...(active ? styles.navActive : {}),
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                }}
              >
                <Icon size={19} />
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <div style={styles.sidebarBottom}>
          <div style={styles.userMini}>
            <div style={styles.avatar}>
              {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div style={{ minWidth: 0 }}>
                <div style={styles.userName}>
                  {user?.name || user?.email || "User"}
                </div>
                <div style={styles.userRole}>{role}</div>
              </div>
            )}
          </div>

          <button
            style={styles.logoutButton}
            onClick={() => onLogout?.()}
          >
            <LogOut size={18} />
            {sidebarOpen && "Logout"}
          </button>
        </div>
      </aside>

      <main style={styles.main}>
        <header style={styles.topbar}>
          <div style={styles.topLeft}>
            <button
              style={styles.iconButton}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle sidebar"
            >
              <Menu size={21} />
            </button>
            <div>
              <h1 style={styles.topTitle}>{pageTitle}</h1>
              <p style={styles.topSubtitle}>
                TwinVerse / {pageTitle}
              </p>
            </div>
          </div>

          <div style={styles.topRight}>
            <span style={styles.rolePill}>
              <ShieldCheck size={15} /> {role}
            </span>
            <button
              style={styles.iconButton}
              onClick={fetchMachines}
              title="Refresh"
            >
              <RefreshCw size={19} />
            </button>
          </div>
        </header>

        <div style={styles.content}>
          {error && (
            <div style={styles.errorBanner}>
              <AlertTriangle size={18} />
              <span>{error}</span>
              <button
                style={styles.closeError}
                onClick={() => setError("")}
              >
                <X size={17} />
              </button>
            </div>
          )}

          {activeTab === "Dashboard" && (
            <div>
              <div style={styles.welcome}>
                <div>
                  <h2 style={styles.welcomeTitle}>Welcome to TwinVerse</h2>
                  <p style={styles.welcomeText}>
                    Monitor industrial machines, sensor readings and machine
                    health from one dashboard.
                  </p>
                </div>
                <div style={styles.welcomeIcon}>
                  <Activity size={48} />
                </div>
              </div>

              {loading ? (
                <p style={styles.loading}>Loading machine data...</p>
              ) : (
                <>
                  <div style={styles.statsGrid}>
                    <StatCard
                      icon={Cpu}
                      title="Total Machines"
                      value={stats.total}
                      subtitle="Registered machines"
                      color="#38bdf8"
                    />
                    <StatCard
                      icon={CheckCircle}
                      title="Running"
                      value={stats.running}
                      subtitle="Machines operating"
                      color="#22c55e"
                    />
                    <StatCard
                      icon={AlertTriangle}
                      title="Stopped"
                      value={stats.stopped}
                      subtitle="Machines stopped"
                      color="#ef4444"
                    />
                    <StatCard
                      icon={Settings}
                      title="Maintenance"
                      value={stats.maintenance}
                      subtitle="Under maintenance"
                      color="#f59e0b"
                    />
                  </div>

                  <h3 style={styles.sectionTitle}>Sensor Overview</h3>
                  <div style={styles.statsGrid}>
                    <StatCard
                      icon={Thermometer}
                      title="Avg Temperature"
                      value={`${stats.avgTemperature}°C`}
                      subtitle="Across all machines"
                      color="#fb923c"
                    />
                    <StatCard
                      icon={Activity}
                      title="Avg Vibration"
                      value={stats.avgVibration}
                      subtitle="Sensor reading"
                      color="#60a5fa"
                    />
                    <StatCard
                      icon={Gauge}
                      title="Avg Pressure"
                      value={stats.avgPressure}
                      subtitle="Sensor reading"
                      color="#c084fc"
                    />
                    <StatCard
                      icon={Bell}
                      title="Active Alerts"
                      value={alerts.length}
                      subtitle="Requires attention"
                      color="#f87171"
                    />
                  </div>
                </>
              )}

              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>Machine Overview</h3>
                <button
                  style={styles.secondaryButton}
                  onClick={() => setActiveTab("Machines")}
                >
                  View all machines
                </button>
              </div>

              <MachineCards
                machines={machines.slice(0, 4)}
                canEdit={can("edit")}
                canDelete={can("delete")}
                onEdit={openEditForm}
                onDelete={deleteMachine}
                onTwin={() => setActiveTab("Digital Twin")}
              />
            </div>
          )}

          {activeTab === "Machines" && (
            <div>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Machine Management</h2>
                  <p style={styles.muted}>
                    View and manage your industrial machines.
                  </p>
                </div>
                {can("add") && (
                  <button style={styles.primaryButton} onClick={openAddForm}>
                    <Plus size={17} /> Add Machine
                  </button>
                )}
              </div>

              <div style={styles.searchBox}>
                <Search size={18} color="#94a3b8" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search machine name, ID, type or location..."
                  style={styles.searchInput}
                />
              </div>

              {loading ? (
                <p style={styles.loading}>Loading machines...</p>
              ) : (
                <MachineCards
                  machines={filteredMachines}
                  canEdit={can("edit")}
                  canDelete={can("delete")}
                  onEdit={openEditForm}
                  onDelete={deleteMachine}
                  onTwin={() => setActiveTab("Digital Twin")}
                />
              )}
            </div>
          )}

          {activeTab === "Digital Twin" && (
            <DigitalTwin machines={machines} />
          )}

          {activeTab === "Analytics" && (
            <div>
              <h2 style={styles.sectionTitle}>Machine Analytics</h2>
              <p style={styles.muted}>
                Current sensor readings across registered machines.
              </p>

              {machines.length === 0 ? (
                <div style={styles.empty}>No machine data available.</div>
              ) : (
                <div style={styles.chartGrid}>
                  <div style={styles.chartCard}>
                    <h3 style={styles.cardTitle}>Temperature Analysis</h3>
                    <div style={{ width: "100%", height: 300 }}>
                      <ResponsiveContainer>
                        <LineChart data={chartData}>
                          <CartesianGrid stroke="#334155" />
                          <XAxis dataKey="name" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" />
                          <Tooltip />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="temperature"
                            stroke="#fb923c"
                            strokeWidth={3}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div style={styles.chartCard}>
                    <h3 style={styles.cardTitle}>Vibration Analysis</h3>
                    <div style={{ width: "100%", height: 300 }}>
                      <ResponsiveContainer>
                        <BarChart data={chartData}>
                          <CartesianGrid stroke="#334155" />
                          <XAxis dataKey="name" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="vibration" fill="#60a5fa" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div style={styles.chartCard}>
                    <h3 style={styles.cardTitle}>Pressure Analysis</h3>
                    <div style={{ width: "100%", height: 300 }}>
                      <ResponsiveContainer>
                        <LineChart data={chartData}>
                          <CartesianGrid stroke="#334155" />
                          <XAxis dataKey="name" stroke="#94a3b8" />
                          <YAxis stroke="#94a3b8" />
                          <Tooltip />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="pressure"
                            stroke="#c084fc"
                            strokeWidth={3}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "Alerts" && (
            <div>
              <h2 style={styles.sectionTitle}>Machine Alerts</h2>
              <p style={styles.muted}>
                Alerts are calculated from the latest machine readings.
              </p>

              {alerts.length === 0 ? (
                <div style={styles.successPanel}>
                  <CheckCircle size={22} />
                  <div>
                    <strong>All systems normal</strong>
                    <p>No active machine alerts found.</p>
                  </div>
                </div>
              ) : (
                <div style={styles.alertList}>
                  {alerts.map((alert) => (
                    <div key={alert.id} style={styles.alertRow}>
                      <AlertTriangle
                        color={
                          alert.severity === "Critical"
                            ? "#ef4444"
                            : "#f59e0b"
                        }
                      />
                      <div style={{ flex: 1 }}>
                        <strong>{alert.name}</strong>
                        <p style={styles.muted}>{alert.message}</p>
                      </div>
                      <span
                        style={{
                          ...styles.status,
                          color:
                            alert.severity === "Critical"
                              ? "#f87171"
                              : "#fbbf24",
                          background:
                            alert.severity === "Critical"
                              ? "#ef444420"
                              : "#f59e0b20",
                        }}
                      >
                        {alert.severity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "Users" && can("users") && (
            <div>
              <div style={styles.sectionHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>User Management</h2>
                  <p style={styles.muted}>
                    View registered users and their assigned roles.
                  </p>
                </div>
                <button style={styles.secondaryButton} onClick={fetchUsers}>
                  <RefreshCw size={16} /> Refresh Users
                </button>
              </div>

              {usersError && (
                <div style={styles.errorBanner}>{usersError}</div>
              )}

              {usersLoading ? (
                <p style={styles.loading}>Loading users...</p>
              ) : (
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((item) => (
                        <tr key={item._id}>
                          <td>{item.name || "—"}</td>
                          <td>{item.email}</td>
                          <td>
                            <span style={styles.rolePill}>{item.role}</span>
                          </td>
                          <td>
                            {item._id !== user?._id &&
                              item.email !== user?.email && (
                                <button
                                  style={styles.dangerIconButton}
                                  onClick={() => deleteUser(item._id)}
                                  title="Delete user"
                                >
                                  <Trash2 size={17} />
                                </button>
                              )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && (
                    <p style={styles.loading}>No users found.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <div style={styles.modalBackdrop}>
          <form style={styles.modal} onSubmit={saveMachine}>
            <div style={styles.modalHeader}>
              <h2 style={{ margin: 0 }}>
                {editingMachine ? "Edit Machine" : "Add Machine"}
              </h2>
              <button
                type="button"
                style={styles.iconButton}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div style={styles.formGrid}>
              {[
                ["machineId", "Machine ID"],
                ["machineName", "Machine Name"],
                ["machineType", "Machine Type"],
                ["location", "Location"],
                ["temperature", "Temperature"],
                ["vibration", "Vibration"],
                ["pressure", "Pressure"],
              ].map(([key, label]) => (
                <label key={key} style={styles.formLabel}>
                  {label}
                  <input
                    style={styles.formInput}
                    required
                    type={
                      ["temperature", "vibration", "pressure"].includes(key)
                        ? "number"
                        : "text"
                    }
                    step="any"
                    value={form[key]}
                    onChange={(e) =>
                      setForm({ ...form, [key]: e.target.value })
                    }
                  />
                </label>
              ))}

              <label style={styles.formLabel}>
                Status
                <select
                  style={styles.formInput}
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option>Running</option>
                  <option>Stopped</option>
                  <option>Maintenance</option>
                </select>
              </label>
            </div>

            <div style={styles.modalActions}>
              <button
                type="button"
                style={styles.secondaryButton}
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={styles.primaryButton}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Machine"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function MachineCards({
  machines,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onTwin,
}) {
  if (!machines.length) {
    return <div style={styles.empty}>No machines found.</div>;
  }

  return (
    <div style={styles.machineGrid}>
      {machines.map((machine) => (
        <div key={getId(machine)} style={styles.machineCard}>
          <div style={styles.machineCardTop}>
            <div style={styles.machineIcon}>
              <Cpu size={22} />
            </div>
            <span
              style={{
                ...styles.status,
                color: getStatusColor(machine.status),
                background: `${getStatusColor(machine.status)}20`,
              }}
            >
              {machine.status || "Unknown"}
            </span>
          </div>

          <h3 style={styles.machineName}>
            {machine.machineName || "Unnamed Machine"}
          </h3>
          <p style={styles.muted}>
            {machine.machineId || "No machine ID"} ·{" "}
            {machine.machineType || "Industrial"}
          </p>
          <p style={styles.muted}>
            Location: {machine.location || "Not specified"}
          </p>

          <div style={styles.sensorGrid}>
            <div>
              <Thermometer size={17} color="#fb923c" />
              <strong>{machine.temperature ?? 0}°C</strong>
              <small>Temperature</small>
            </div>
            <div>
              <Waves size={17} color="#60a5fa" />
              <strong>{machine.vibration ?? 0}</strong>
              <small>Vibration</small>
            </div>
            <div>
              <Gauge size={17} color="#c084fc" />
              <strong>{machine.pressure ?? 0}</strong>
              <small>Pressure</small>
            </div>
          </div>

          <div style={styles.machineActions}>
            <button style={styles.secondaryButton} onClick={onTwin}>
              <RotateCcw size={15} /> View Twin
            </button>

            {canEdit && (
              <button
                style={styles.iconButton}
                onClick={() => onEdit(machine)}
                title="Edit"
              >
                <Pencil size={17} />
              </button>
            )}

            {canDelete && (
              <button
                style={styles.dangerIconButton}
                onClick={() => onDelete(machine)}
                title="Delete"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    display: "flex",
    background: "#080f1e",
    color: "#f8fafc",
    fontFamily: "Arial, sans-serif",
  },
  sidebar: {
    background: "#0f172a",
    borderRight: "1px solid #263449",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    flexShrink: 0,
    transition: "width 0.2s",
    overflow: "hidden",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 11,
    padding: "22px 16px",
    minHeight: 76,
  },
  brandIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    background: "#0ea5e9",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
  },
  brandName: { fontSize: 19, fontWeight: 800 },
  brandCaption: { color: "#64748b", fontSize: 9, marginTop: 3 },
  navLabel: {
    color: "#64748b",
    fontSize: 10,
    fontWeight: 800,
    padding: "15px 19px 9px",
  },
  nav: { display: "grid", gap: 5, padding: "0 10px" },
  navButton: {
    display: "flex",
    alignItems: "center",
    gap: 13,
    padding: "12px 13px",
    border: 0,
    borderRadius: 9,
    background: "transparent",
    color: "#94a3b8",
    cursor: "pointer",
    fontSize: 14,
    whiteSpace: "nowrap",
  },
  navActive: {
    background: "#075985",
    color: "#fff",
  },
  sidebarBottom: { marginTop: "auto", padding: 12 },
  userMini: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "12px 3px",
    borderTop: "1px solid #263449",
  },
  avatar: {
    width: 35,
    height: 35,
    borderRadius: "50%",
    background: "#334155",
    display: "grid",
    placeItems: "center",
    fontWeight: 800,
    flexShrink: 0,
  },
  userName: {
    fontSize: 12,
    fontWeight: 700,
    maxWidth: 145,
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  userRole: { color: "#94a3b8", fontSize: 11, marginTop: 3 },
  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 11,
    width: "100%",
    color: "#fca5a5",
    background: "#7f1d1d30",
    border: 0,
    borderRadius: 8,
    cursor: "pointer",
  },
  main: { flex: 1, minWidth: 0 },
  topbar: {
    height: 76,
    borderBottom: "1px solid #263449",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 25px",
    background: "#0b1424",
    gap: 12,
  },
  topLeft: { display: "flex", alignItems: "center", gap: 15 },
  topTitle: { margin: 0, fontSize: 20 },
  topSubtitle: { color: "#64748b", fontSize: 11, margin: "5px 0 0" },
  topRight: { display: "flex", alignItems: "center", gap: 12 },
  rolePill: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    border: "1px solid #334155",
    borderRadius: 20,
    padding: "7px 11px",
    color: "#7dd3fc",
    fontSize: 12,
  },
  iconButton: {
    border: "1px solid #334155",
    background: "#172338",
    color: "#cbd5e1",
    borderRadius: 8,
    padding: 9,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  content: { padding: 25, maxWidth: 1600, margin: "0 auto" },
  welcome: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
    padding: 25,
    borderRadius: 14,
    background: "linear-gradient(120deg,#0c4a6e,#172554)",
    marginBottom: 22,
  },
  welcomeTitle: { margin: "0 0 8px", fontSize: 24 },
  welcomeText: { margin: 0, color: "#bae6fd", fontSize: 13 },
  welcomeIcon: { color: "#7dd3fc", padding: 10 },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))",
    gap: 15,
    marginBottom: 25,
  },
  statCard: {
    padding: 18,
    borderRadius: 12,
    background: "#111e32",
    border: "1px solid #263449",
  },
  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
    display: "grid",
    placeItems: "center",
    marginBottom: 13,
  },
  statTitle: { color: "#94a3b8", fontSize: 12 },
  statValue: { fontSize: 27, fontWeight: 800, margin: "6px 0" },
  statSubtitle: { color: "#64748b", fontSize: 11 },
  sectionTitle: { fontSize: 19, margin: "15px 0 8px" },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 15,
    flexWrap: "wrap",
    margin: "10px 0 18px",
  },
  muted: { color: "#94a3b8", fontSize: 12 },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    background: "#0284c7",
    color: "white",
    border: 0,
    borderRadius: 8,
    padding: "11px 15px",
    cursor: "pointer",
    fontWeight: 700,
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    background: "#1e293b",
    color: "#cbd5e1",
    border: "1px solid #334155",
    borderRadius: 8,
    padding: "9px 11px",
    cursor: "pointer",
    fontSize: 12,
  },
  dangerIconButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#7f1d1d30",
    color: "#f87171",
    border: "1px solid #7f1d1d",
    borderRadius: 8,
    padding: 9,
    cursor: "pointer",
  },
  machineGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(245px,1fr))",
    gap: 15,
  },
  machineCard: {
    padding: 17,
    borderRadius: 12,
    background: "#111e32",
    border: "1px solid #263449",
    minWidth: 0,
  },
  machineCardTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  machineIcon: {
    width: 40,
    height: 40,
    display: "grid",
    placeItems: "center",
    borderRadius: 10,
    background: "#0c4a6e",
    color: "#7dd3fc",
  },
  status: {
    padding: "6px 10px",
    borderRadius: 20,
    fontSize: 10,
    fontWeight: 800,
  },
  machineName: { fontSize: 17, margin: "15px 0 6px" },
  sensorGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3,minmax(0,1fr))",
    gap: 7,
    margin: "18px 0",
  },
  sensorGridItem: { minWidth: 0 },
  machineActions: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    flexWrap: "wrap",
    borderTop: "1px solid #263449",
    paddingTop: 13,
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "#111e32",
    border: "1px solid #334155",
    borderRadius: 9,
    padding: "0 13px",
    marginBottom: 18,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    padding: 13,
    background: "transparent",
    border: 0,
    outline: 0,
    color: "white",
  },
  chartGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))",
    gap: 17,
    marginTop: 20,
  },
  chartCard: {
    background: "#111e32",
    border: "1px solid #263449",
    borderRadius: 12,
    padding: 17,
    minWidth: 0,
  },
  cardTitle: { margin: "0 0 15px", fontSize: 15 },
  alertList: { display: "grid", gap: 12, marginTop: 20 },
  alertRow: {
    display: "flex",
    alignItems: "center",
    gap: 13,
    background: "#111e32",
    border: "1px solid #334155",
    padding: 16,
    borderRadius: 10,
  },
  successPanel: {
    display: "flex",
    alignItems: "center",
    gap: 14,
    padding: 20,
    borderRadius: 10,
    background: "#14532d30",
    border: "1px solid #166534",
    color: "#86efac",
    marginTop: 20,
  },
  tableWrap: {
    overflowX: "auto",
    background: "#111e32",
    border: "1px solid #334155",
    borderRadius: 12,
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
  },
  rolePill: {
    display: "inline-block",
    background: "#075985",
    color: "#bae6fd",
    padding: "5px 9px",
    borderRadius: 15,
    fontSize: 11,
  },
  empty: {
    background: "#111e32",
    border: "1px solid #334155",
    borderRadius: 12,
    padding: 35,
    textAlign: "center",
    color: "#94a3b8",
    marginTop: 15,
  },
  loading: { color: "#94a3b8", padding: 25, textAlign: "center" },
  errorBanner: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "#7f1d1d40",
    border: "1px solid #ef4444",
    color: "#fecaca",
    borderRadius: 9,
    padding: 13,
    marginBottom: 17,
  },
  closeError: {
    marginLeft: "auto",
    border: 0,
    background: "transparent",
    color: "white",
    cursor: "pointer",
  },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    zIndex: 100,
    background: "#000b",
    display: "grid",
    placeItems: "center",
    padding: 15,
    overflowY: "auto",
  },
  modal: {
    width: "min(650px,100%)",
    background: "#111e32",
    border: "1px solid #475569",
    borderRadius: 14,
    padding: 22,
    color: "white",
    maxHeight: "90vh",
    overflowY: "auto",
  },
  modalHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
    gap: 14,
  },
  formLabel: {
    display: "grid",
    gap: 7,
    color: "#cbd5e1",
    fontSize: 12,
  },
  formInput: {
    width: "100%",
    boxSizing: "border-box",
    background: "#0f172a",
    color: "white",
    border: "1px solid #475569",
    borderRadius: 8,
    padding: 11,
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 22,
  },
};
