
import React, { useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Gauge,
  Thermometer,
  Power,
} from "lucide-react";

const getCondition = (machine) => {
  const status = String(machine?.status || "").toLowerCase();
  const temperature = Number(machine?.temperature ?? 0);

  if (["stopped", "inactive", "offline"].includes(status)) {
    return { label: "STOPPED", color: "#64748b" };
  }
  if (temperature > 80) return { label: "CRITICAL", color: "#ef4444" };
  if (temperature >= 70) return { label: "WARNING", color: "#f59e0b" };
  return { label: "NORMAL", color: "#22c55e" };
};

function MachineModel({ machine }) {
  const condition = getCondition(machine);
  const color = condition.color;

  return (
    <group>
      {/* Base */}
      <mesh position={[0, -1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 0.25, 2.5]} />
        <meshStandardMaterial color="#334155" metalness={0.7} />
      </mesh>

      {/* Main machine body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 1.8, 1.7]} />
        <meshStandardMaterial
          color={color}
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>

      {/* Top cover */}
      <mesh position={[0, 0.96, 0]} castShadow>
        <boxGeometry args={[2.95, 0.14, 1.85]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.7} />
      </mesh>

      {/* Motor */}
      <mesh
        position={[-1.75, -0.1, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.55, 0.55, 1.1, 32]} />
        <meshStandardMaterial color="#475569" metalness={0.8} />
      </mesh>

      {/* Motor cap */}
      <mesh
        position={[-1.75, 0.48, 0]}
        rotation={[0, 0, Math.PI / 2]}
      >
        <cylinderGeometry args={[0.3, 0.3, 0.12, 32]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
      </mesh>

      {/* Front control panel */}
      <mesh position={[0.55, 0.15, 0.88]}>
        <boxGeometry args={[0.85, 0.9, 0.12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>

      {/* Status light */}
      <mesh position={[0.55, 0.43, 0.96]}>
        <sphereGeometry args={[0.12, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.5}
        />
      </mesh>

      {/* Display screen */}
      <mesh position={[0.55, 0.08, 0.96]}>
        <boxGeometry args={[0.48, 0.22, 0.025]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" />
      </mesh>

      {/* Machine legs */}
      {[-1.2, 1.2].map((x) =>
        [-0.7, 0.7].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, -0.82, z]}>
            <boxGeometry args={[0.2, 0.65, 0.2]} />
            <meshStandardMaterial color="#64748b" metalness={0.8} />
          </mesh>
        ))
      )}

      {/* Front rollers */}
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <mesh
          key={x}
          position={[x, -0.48, 1.32]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.13, 0.13, 0.65, 24]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

function Metric({ icon: Icon, label, value, unit, color }) {
  return (
    <div style={styles.metric}>
      <div style={{ ...styles.metricIcon, color }}>
        <Icon size={21} />
      </div>
      <div>
        <div style={styles.muted}>{label}</div>
        <div style={styles.metricValue}>
          {value} <small>{unit}</small>
        </div>
      </div>
    </div>
  );
}

export default function DigitalTwin({ machines = [] }) {
  const [selectedId, setSelectedId] = useState("");

  const selectedMachine = useMemo(() => {
    if (!machines.length) return null;

    return (
      machines.find(
        (m) => String(m._id || m.machineId) === String(selectedId)
      ) || machines[0]
    );
  }, [machines, selectedId]);

  if (!machines.length) {
    return (
      <div style={styles.empty}>
        <h2>No Machines Available</h2>
        <p>Add a machine to view its Digital Twin.</p>
      </div>
    );
  }

  const temperature = Number(selectedMachine.temperature ?? 0);
  const vibration = Number(selectedMachine.vibration ?? 0);
  const pressure = Number(selectedMachine.pressure ?? 0);
  const condition = getCondition(selectedMachine);
  const isStopped = condition.label === "STOPPED";

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Digital Twin</h1>
          <p style={styles.muted}>
            Interactive 3D industrial machine monitoring
          </p>
        </div>

        <select
          style={styles.select}
          value={String(selectedMachine._id || selectedMachine.machineId)}
          onChange={(e) => setSelectedId(e.target.value)}
        >
          {machines.map((machine) => (
            <option
              key={machine._id || machine.machineId}
              value={String(machine._id || machine.machineId)}
            >
              {machine.machineName || machine.machineId}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.layout}>
        <section style={styles.viewerCard}>
          <div style={styles.cardHeader}>
            <div>
              <strong>
                {selectedMachine.machineName || "Industrial Machine"}
              </strong>
              <div style={styles.muted}>
                ID: {selectedMachine.machineId || selectedMachine._id}
              </div>
            </div>

            <span
              style={{
                ...styles.status,
                color: condition.color,
                background: `${condition.color}20`,
              }}
            >
              {condition.label}
            </span>
          </div>

          <div style={styles.canvasWrap}>
            <Canvas
              camera={{ position: [5, 3.5, 6], fov: 42 }}
              gl={{ antialias: true }}
              onCreated={({ gl }) => {
                gl.setClearColor("#0f172a");
              }}
            >
              <ambientLight intensity={1.2} />
              <directionalLight
                position={[5, 8, 5]}
                intensity={2}
                castShadow
              />
              <pointLight position={[-4, 3, -3]} intensity={1.2} />

              <MachineModel machine={selectedMachine} />

              <gridHelper
                args={[12, 12, "#334155", "#1e293b"]}
                position={[0, -1.29, 0]}
              />

              <OrbitControls
                enablePan
                enableZoom
                enableRotate
                minDistance={3}
                maxDistance={12}
                target={[0, 0, 0]}
              />
            </Canvas>
          </div>

          <div style={styles.canvasFooter}>
            Drag to rotate · Scroll to zoom · Right-click to move
          </div>
        </section>

        <aside style={styles.side}>
          <section style={styles.card}>
            <h3 style={styles.cardTitle}>Machine Condition</h3>

            <div
              style={{
                ...styles.conditionBox,
                color: condition.color,
                borderColor: condition.color,
                background: `${condition.color}15`,
              }}
            >
              {condition.label}
            </div>

            <p style={styles.infoLine}>
              <span>Machine</span>
              <strong>{selectedMachine.machineName || "Machine"}</strong>
            </p>
            <p style={styles.infoLine}>
              <span>Type</span>
              <strong>{selectedMachine.machineType || "Industrial"}</strong>
            </p>
            <p style={styles.infoLine}>
              <span>Location</span>
              <strong>{selectedMachine.location || "Not specified"}</strong>
            </p>
          </section>

          <section style={styles.card}>
            <h3 style={styles.cardTitle}>Sensor Monitoring</h3>

            <Metric
              icon={Thermometer}
              label="Temperature"
              value={temperature}
              unit="°C"
              color="#fb923c"
            />

            <div style={styles.progressTrack}>
              <div
                style={{
                  ...styles.progress,
                  width: `${Math.min((temperature / 120) * 100, 100)}%`,
                  background: condition.color,
                }}
              />
            </div>

            <Metric
              icon={Activity}
              label="Vibration"
              value={vibration}
              unit=""
              color="#60a5fa"
            />

            <Metric
              icon={Gauge}
              label="Pressure"
              value={pressure}
              unit=""
              color="#c084fc"
            />

            <Metric
              icon={Power}
              label="Status"
              value={selectedMachine.status || "Unknown"}
              unit=""
              color="#4ade80"
            />
          </section>

          <section style={styles.card}>
            <h3 style={styles.cardTitle}>Temperature Legend</h3>
            <p style={{ color: "#22c55e" }}>🟢 Below 70°C — Normal</p>
            <p style={{ color: "#f59e0b" }}>🟠 70°C to 80°C — Warning</p>
            <p style={{ color: "#ef4444" }}>🔴 Above 80°C — Critical</p>
            <p style={{ color: "#94a3b8" }}>⚫ Stopped — Inactive</p>
          </section>

          {temperature > 80 && !isStopped && (
            <div style={styles.alert}>
              <AlertTriangle size={20} />
              <div>
                <strong>High Temperature Alert!</strong>
                <p>Machine temperature exceeds 80°C.</p>
              </div>
            </div>
          )}

          {temperature < 70 && !isStopped && (
            <div style={styles.success}>
              <CheckCircle size={20} />
              <span>Machine temperature is normal.</span>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

const styles = {
  page: {
    color: "#f8fafc",
    width: "100%",
    fontFamily: "Arial, sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
    marginBottom: 22,
  },
  heading: { fontSize: 27, fontWeight: 800, margin: "0 0 7px" },
  muted: { color: "#94a3b8", fontSize: 13 },
  select: {
    background: "#0f172a",
    color: "white",
    border: "1px solid #475569",
    borderRadius: 9,
    padding: "12px 15px",
    minWidth: 190,
  },
  layout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(260px, 1fr)",
    gap: 18,
    alignItems: "start",
  },
  viewerCard: {
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: 14,
    overflow: "hidden",
    minWidth: 0,
  },
  cardHeader: {
    padding: 17,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottom: "1px solid #334155",
  },
  status: {
    padding: "7px 12px",
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 800,
  },
  canvasWrap: {
    height: 440,
    width: "100%",
    background: "#0f172a",
  },
  canvasFooter: {
    padding: 12,
    textAlign: "center",
    borderTop: "1px solid #334155",
    color: "#94a3b8",
    fontSize: 12,
  },
  side: { display: "grid", gap: 15 },
  card: {
    background: "#0f172a",
    border: "1px solid #334155",
    borderRadius: 14,
    padding: 17,
  },
  cardTitle: { fontSize: 16, margin: "0 0 16px" },
  conditionBox: {
    border: "1px solid",
    borderRadius: 9,
    textAlign: "center",
    fontWeight: 800,
    padding: 13,
    marginBottom: 14,
  },
  infoLine: {
    display: "flex",
    justifyContent: "space-between",
    gap: 10,
    color: "#94a3b8",
    fontSize: 13,
  },
  metric: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    margin: "15px 0",
  },
  metricIcon: {
    width: 38,
    height: 38,
    background: "#1e293b",
    borderRadius: 9,
    display: "grid",
    placeItems: "center",
  },
  metricValue: { fontSize: 17, fontWeight: 800, marginTop: 3 },
  progressTrack: {
    height: 7,
    background: "#334155",
    borderRadius: 10,
    overflow: "hidden",
    margin: "0 0 17px",
  },
  progress: { height: "100%", borderRadius: 10 },
  alert: {
    display: "flex",
    gap: 10,
    padding: 14,
    borderRadius: 10,
    background: "#7f1d1d40",
    border: "1px solid #ef4444",
    color: "#fca5a5",
    fontSize: 13,
  },
  success: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 10,
    background: "#14532d40",
    border: "1px solid #22c55e",
    color: "#86efac",
    fontSize: 13,
  },
  empty: {
    padding: 45,
    textAlign: "center",
    color: "white",
    background: "#0f172a",
    borderRadius: 12,
  },
};

