
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Activity,
  Thermometer,
  Gauge,
  Waves,
  Cpu,
  RefreshCw,
  Factory,
  Wifi,
  AlertTriangle
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:5000/api/machines";

function App() {
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMachines = async () => {
    try {
      const response = await axios.get(API_URL);

      // Handle both array and wrapped API responses
      const data = response.data;
      const machineList = Array.isArray(data)
        ? data
        : Array.isArray(data.machines)
          ? data.machines
          : [];

      setMachines(machineList);
      setError("");
    } catch (err) {
      console.error("API Error:", err);
      setError(
        err.response?.data?.message ||
        "Cannot connect to backend. Check port 5000."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMachines();
    const timer = setInterval(fetchMachines, 5000);
    return () => clearInterval(timer);
  }, []);

  const average = (field) => {
    if (machines.length === 0) return "0.0";

    const total = machines.reduce(
      (sum, machine) => sum + (Number(machine[field]) || 0),
      0
    );

    return (total / machines.length).toFixed(1);
  };

  const running = machines.filter(
    m => m.status === "Running"
  ).length;

  const stopped = machines.filter(
    m => m.status === "Stopped"
  ).length;

  const maintenance = machines.filter(
    m => m.status === "Maintenance"
  ).length;

  return (
    <div className="dashboard">

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Factory size={25} />
          </div>
          <div>
            <h2>TwinVerse</h2>
            <span>INDUSTRIAL INTELLIGENCE</span>
          </div>
        </div>

        <p className="nav-label">MAIN MENU</p>

        <div className="nav-item active">
          <Activity size={19} /> Dashboard
        </div>

        <div className="nav-item">
          <Cpu size={19} /> Machines
        </div>

        <div className="nav-item">
          <Waves size={19} /> Sensor Monitoring
        </div>

        <div className="nav-item">
          <Gauge size={19} /> Digital Twin
        </div>

        <div className="sidebar-bottom">
          <div className="connection">
            <span className="live-dot"></span>
            System Interface
            <small>Auto refresh: 5 sec</small>
          </div>
          <p>© 2026 TwinVerse</p>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="breadcrumb">OVERVIEW / DASHBOARD</p>
            <h1>Industrial Dashboard</h1>
            <p className="subtitle">
              Real-time machine monitoring and digital intelligence
            </p>
          </div>

          <button className="refresh-btn" onClick={fetchMachines}>
            <RefreshCw size={16} /> Refresh
          </button>
        </header>

        <section className="welcome-panel">
          <div>
            <span className="eyebrow">TWINVERSE CONTROL CENTER</span>
            <h2>Welcome to your Smart Factory</h2>
            <p>
              Monitor industrial machines, track sensor values
              and manage equipment performance.
            </p>
          </div>

          <div className="welcome-icon">
            <Factory size={65} />
          </div>
        </section>

        {error && (
          <div className="error-message">
            <AlertTriangle size={18} />
            {error}
          </div>
        )}

        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-heading">
              Total Machines <Cpu size={20} />
            </div>
            <h2>{machines.length}</h2>
            <span>Registered equipment</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              Running <Activity size={20} />
            </div>
            <h2 className="green">{running}</h2>
            <span>Machines operational</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              Stopped <AlertTriangle size={20} />
            </div>
            <h2 className="red">{stopped}</h2>
            <span>Machines stopped</span>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              Maintenance <Gauge size={20} />
            </div>
            <h2 className="orange">{maintenance}</h2>
            <span>Under maintenance</span>
          </div>

        </section>

        <section className="sensor-section">
          <div className="section-heading">
            <div>
              <h2>Sensor Overview</h2>
              <p>Average readings across registered machines</p>
            </div>
          </div>

          <div className="sensor-grid">

            <div className="sensor-card">
              <Thermometer className="sensor-icon temp" size={24} />
              <span>Average Temperature</span>
              <h2>{average("temperature")} <small>°C</small></h2>
            </div>

            <div className="sensor-card">
              <Activity className="sensor-icon vibration" size={24} />
              <span>Average Vibration</span>
              <h2>{average("vibration")} <small>mm/s</small></h2>
            </div>

            <div className="sensor-card">
              <Gauge className="sensor-icon pressure" size={24} />
              <span>Average Pressure</span>
              <h2>{average("pressure")} <small>bar</small></h2>
            </div>

          </div>
        </section>

        <section className="machine-section">
          <div className="section-heading">
            <div>
              <h2>Machine Monitoring</h2>
              <p>Equipment data from MongoDB</p>
            </div>

            <span className="live-badge">
              <span className="live-dot"></span> LIVE DATA
            </span>
          </div>

          {loading ? (
            <p className="empty-state">Loading machines...</p>
          ) : machines.length === 0 ? (
            <p className="empty-state">
              No machines found. Add a machine using the backend API.
            </p>
          ) : (
            <div className="machine-grid">
              {machines.map((machine, index) => (
                <div
                  className="machine-card"
                  key={machine._id || machine.machineId || index}
                >
                  <div className="machine-top">
                    <div className="machine-icon">
                      <Factory size={23} />
                    </div>

                    <span className={`status ${
                      String(machine.status || "Stopped").toLowerCase()
                    }`}>
                      {machine.status || "Stopped"}
                    </span>
                  </div>

                  <h3>{machine.machineName}</h3>
                  <p className="machine-id">{machine.machineId}</p>
                  <p className="machine-location">{machine.location}</p>

                  <div className="machine-readings">
                    <div>
                      <Thermometer size={17} />
                      <span>Temperature</span>
                      <strong>{machine.temperature} °C</strong>
                    </div>

                    <div>
                      <Activity size={17} />
                      <span>Vibration</span>
                      <strong>{machine.vibration} mm/s</strong>
                    </div>

                    <div>
                      <Gauge size={17} />
                      <span>Pressure</span>
                      <strong>{machine.pressure} bar</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="footer">
          <span><Wifi size={15} /> TwinVerse Backend Interface</span>
          <span>Industrial Digital Twin Platform</span>
        </footer>

      </main>
    </div>
  );
}

export default App;
