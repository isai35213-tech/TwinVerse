
import express from "express";
import Machine from "../models/Machine.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// All logged-in roles can view machines
router.get("/", protect, async (req, res) => {
  try {
    const machines = await Machine.find().sort({ createdAt: -1 });
    res.json(machines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin and Engineer can add machines
router.post(
  "/",
  protect,
  authorize("Admin", "Engineer"),
  async (req, res) => {
    try {
      const machine = await Machine.create(req.body);
      res.status(201).json(machine);
    } catch (error) {
      res.status(400).json({
        message:
          error.code === 11000
            ? "Machine ID already exists"
            : error.message
      });
    }
  }
);

// Admin and Engineer can update machines
router.put(
  "/:id",
  protect,
  authorize("Admin", "Engineer"),
  async (req, res) => {
    try {
      const machine = await Machine.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      if (!machine) {
        return res.status(404).json({
          message: "Machine not found"
        });
      }

      res.json(machine);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

// Only Admin can delete machines
router.delete(
  "/:id",
  protect,
  authorize("Admin"),
  async (req, res) => {
    try {
      const machine = await Machine.findByIdAndDelete(req.params.id);

      if (!machine) {
        return res.status(404).json({
          message: "Machine not found"
        });
      }

      res.json({
        message: "Machine deleted successfully"
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
);

export default router;
