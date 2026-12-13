
import mongoose from "mongoose";

const machineSchema = new mongoose.Schema({
  machineId: { type: String, required: true, unique: true, trim: true },
  machineName: { type: String, required: true, trim: true },
  machineType: { type: String, default: "Manufacturing" },
  location: { type: String, required: true },
  temperature: { type: Number, required: true },
  vibration: { type: Number, required: true },
  pressure: { type: Number, required: true },
  status: {
    type: String,
    enum: ["Running", "Stopped", "Maintenance"],
    default: "Running"
  }
}, { timestamps: true });

export default mongoose.model("Machine", machineSchema);
