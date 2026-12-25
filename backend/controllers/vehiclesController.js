
const Vehicle = require("../models/vehicle.js");
const Plan = require("../models/plan.js");

exports.createVehicle = async (req, res) => {
  try {
    const vehicleData = { ...req.body };

    if (vehicleData.stock === undefined || vehicleData.stock === null) {
      vehicleData.stock = 10;
    }

    const vehicle = new Vehicle(vehicleData);
    await vehicle.save();

    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getVehicles = async (req, res) => {
  try {
    // Show all vehicles, including out-of-stock vehicles.
    const vehicles = await Vehicle.find({});
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateVehicleAvailability = async (req, res) => {
  try {
    const { vehicleId, available } = req.body;

    const vehicle = await Vehicle.findByIdAndUpdate(
      vehicleId,
      { available },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ error: "Vehicle not found" });
    }

    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
