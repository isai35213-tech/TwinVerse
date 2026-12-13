
const Machine = require("../models/Machine");

// 1. Add a new machine
const addMachine = async (req, res) => {
    try {
        const {
            machineId,
            machineName,
            machineType,
            location,
            temperature,
            vibration,
            pressure,
            status
        } = req.body;

        const existingMachine = await Machine.findOne({ machineId });

        if (existingMachine) {
            return res.status(400).json({
                message: "Machine ID already exists"
            });
        }

        const machine = await Machine.create({
            machineId,
            machineName,
            machineType,
            location,
            temperature,
            vibration,
            pressure,
            status
        });

        res.status(201).json({
            message: "Machine added successfully",
            machine
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 2. Get all machines
const getMachines = async (req, res) => {
    try {
        const machines = await Machine.find();

        res.status(200).json({
            count: machines.length,
            machines
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 3. Get one machine by ID
const getMachineById = async (req, res) => {
    try {
        const machine = await Machine.findById(req.params.id);

        if (!machine) {
            return res.status(404).json({
                message: "Machine not found"
            });
        }

        res.status(200).json(machine);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 4. Update machine
const updateMachine = async (req, res) => {
    try {
        const machine = await Machine.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!machine) {
            return res.status(404).json({
                message: "Machine not found"
            });
        }

        res.status(200).json({
            message: "Machine updated successfully",
            machine
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// 5. Delete machine
const deleteMachine = async (req, res) => {
    try {
        const machine = await Machine.findByIdAndDelete(
            req.params.id
        );

        if (!machine) {
            return res.status(404).json({
                message: "Machine not found"
            });
        }

        res.status(200).json({
            message: "Machine deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    addMachine,
    getMachines,
    getMachineById,
    updateMachine,
    deleteMachine
};
