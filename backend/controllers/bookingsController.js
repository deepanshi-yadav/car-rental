
const Booking = require("../models/booking");
const Vehicle = require("../models/vehicle");
const { sendNotification } = require("../utils/notifications");

exports.createBooking = async (req, res) => {
  let reservedVehicle = null;

  try {
    const {
      vehicleId,
      vehicleName,
      vehicleImage,
      pricePerDay,
      days,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      location,
      totalPrice
    } = req.body;

    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Atomically reduce stock only when stock is greater than zero.
    reservedVehicle = await Vehicle.findOneAndUpdate(
      {
        _id: vehicleId,
        stock: { $gt: 0 }
      },
      {
        $inc: { stock: -1 }
      },
      { new: true }
    );

    if (!reservedVehicle) {
      return res.status(400).json({
        message: "Vehicle is out of stock"
      });
    }

    // Keep the old availability field compatible with the stock count.
    reservedVehicle.available = reservedVehicle.stock > 0;
    await reservedVehicle.save();

    const booking = await Booking.create({
      userId: req.user.id,
      vehicleId,
      vehicleName,
      vehicleImage,
      pricePerDay,
      days,
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      location,
      totalPrice
    });

    try {
      sendNotification(
        "booking",
        `Booking confirmed for ${vehicleName}. Total: ₹${totalPrice}`,
        req.user.email || "user@example.com"
      );
    } catch (notificationError) {
      console.error("Booking notification error:", notificationError);
    }

    res.status(201).json(booking);
  } catch (error) {
    // Restore stock if booking creation failed after stock was reserved.
    if (reservedVehicle) {
      await Vehicle.findByIdAndUpdate(reservedVehicle._id, {
        $inc: { stock: 1 },
        $set: { available: true }
      });
    }

    console.error("Booking error:", error);

    res.status(500).json({
      message: "Booking failed",
      error: error.message
    });
  }
};

exports.getBookings = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const bookings = await Booking.find({
      userId: req.user.id
    })
      .populate("vehicleId")
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error("Fetch bookings error:", error);

    res.status(500).json({
      message: "Error fetching bookings",
      error: error.message
    });
  }
};

exports.deleteBooking = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    // Cancel only this user's booking, and only once.
    const booking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
        status: { $ne: "cancelled" }
      },
      {
        $set: { status: "cancelled" }
      },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found or already cancelled"
      });
    }

    // Restore one unit of stock after cancellation.
    const vehicle = await Vehicle.findByIdAndUpdate(
      booking.vehicleId,
      {
        $inc: { stock: 1 },
        $set: { available: true }
      },
      { new: true }
    );

    if (!vehicle) {
      console.error("Vehicle not found for cancelled booking:", booking.vehicleId);
    }

    res.json({
      message: "Booking cancelled successfully",
      booking,
      stock: vehicle ? vehicle.stock : null
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    res.status(500).json({
      message: "Cancel failed",
      error: error.message
    });
  }
};
