
require("dotenv").config();
const mongoose = require("mongoose");
const Machine = require("./models/Machine");

const machines = [
  { machineId: "M001", machineName: "CNC Machine 01", machineType: "CNC", location: "Factory A", temperature: 65, vibration: 2.1, pressure: 5.2, status: "Running" },
  { machineId: "M002", machineName: "Hydraulic Press 01", machineType: "Press", location: "Factory A", temperature: 82, vibration: 5.8, pressure: 8.5, status: "Maintenance" },
  { machineId: "M003", machineName: "Conveyor Belt 01", machineType: "Conveyor", location: "Factory B", temperature: 55, vibration: 1.5, pressure: 4.2, status: "Running" },
  { machineId: "M004", machineName: "Robotic Arm 01", machineType: "Robot", location: "Factory B", temperature: 70, vibration: 3.2, pressure: 6.1, status: "Running" },
  { machineId: "M005", machineName: "Air Compressor 01", machineType: "Compressor", location: "Factory C", temperature: 88, vibration: 6.2, pressure: 9.1, status: "Maintenance" },
  { machineId: "M006", machineName: "Drilling Machine 01", machineType: "Drill", location: "Factory A", temperature: 60, vibration: 2.5, pressure: 5.0, status: "Running" },
  { machineId: "M007", machineName: "Welding Machine 01", machineType: "Welding", location: "Factory C", temperature: 75, vibration: 3.8, pressure: 6.5, status: "Running" },
  { machineId: "M008", machineName: "Packaging Machine 01", machineType: "Packaging", location: "Factory B", temperature: 45, vibration: 1.2, pressure: 3.8, status: "Stopped" },
  { machineId: "M009", machineName: "Lathe Machine 01", machineType: "Lathe", location: "Factory A", temperature: 68, vibration: 2.8, pressure: 5.5, status: "Running" },
  { machineId: "M010", machineName: "Cooling System 01", machineType: "Cooling", location: "Factory C", temperature: 40, vibration: 1.0, pressure: 3.2, status: "Running" },
  { machineId: "M011", machineName: "Milling Machine 01", machineType: "Milling", location: "Factory B", temperature: 90, vibration: 6.5, pressure: 9.5, status: "Maintenance" },
  { machineId: "M012", machineName: "Generator 01", machineType: "Generator", location: "Factory A", temperature: 72, vibration: 3.0, pressure: 6.0, status: "Running" },
  { machineId: "M013", machineName: "Motor Unit 01", machineType: "Motor", location: "Factory C", temperature: 50, vibration: 1.8, pressure: 4.0, status: "Stopped" },
  { machineId: "M014", machineName: "Injection Molding 01", machineType: "Molding", location: "Factory B", temperature: 78, vibration: 4.2, pressure: 7.0, status: "Running" },
  { machineId: "M015", machineName: "Industrial Pump 01", machineType: "Pump", location: "Factory A", temperature: 62, vibration: 2.3, pressure: 5.8, status: "Running" }
];

async function seedMachines() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/twinverse"
    );

    for (const machine of machines) {
      await Machine.findOneAndUpdate(
        { machineId: machine.machineId },
        machine,
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Successfully added/updated 15 sample machines!");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedMachines();
