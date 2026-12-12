const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = require('../models/user');

const Booking = require('../models/booking');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Customer creates a booking
router.post(
    '/',
    authMiddleware,
    roleMiddleware('customer'),
    async (req, res) => {
        try {
            const {
                appliance,
                problem,
                address,
                bookingDate
            } = req.body;

            if (!appliance || !problem || !address || !bookingDate) {
                return res.status(400).json({
                    message: 'Please provide all booking details'
                });
            }

            const booking = await Booking.create({
    customer: req.user.id,
    appliance,
    issueDescription: problem,
    serviceAddress: address,
    preferredDate: bookingDate
});

            res.status(201).json({
                message: 'Booking created successfully',
                booking
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);

// Customer views their bookings
router.get(
    '/my-bookings',
    authMiddleware,
    roleMiddleware('customer'),
    async (req, res) => {
        try {
            const bookings = await Booking.find({
                customer: req.user.id
            });

            res.status(200).json({
                message: 'Bookings fetched successfully',
                bookings
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);

// Admin views all bookings
router.get(
    '/all',
    authMiddleware,
    roleMiddleware('admin'),
    async (req, res) => {
        try {
            const bookings = await Booking.find({})
                .populate('customer', 'name email')
                .populate('technician', 'name email');

            res.status(200).json({
                message: 'All bookings fetched successfully',
                bookings
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);

// Admin assigns a technician to a booking
router.patch(
    '/:id/assign',
    authMiddleware,
    roleMiddleware('admin'),
    async (req, res) => {
        try {
            const { technicianId } = req.body;
            const { id } = req.params;

            // Validate IDs
            if (
                !mongoose.Types.ObjectId.isValid(id) ||
                !mongoose.Types.ObjectId.isValid(technicianId)
            ) {
                return res.status(400).json({
                    message: 'Invalid booking or technician ID'
                });
            }

            // Find booking
            const booking = await Booking.findById(id);

            if (!booking) {
                return res.status(404).json({
                    message: 'Booking not found'
                });
            }

            // Only pending bookings can be assigned
            if (booking.status !== 'pending') {
                return res.status(400).json({
                    message: 'Only pending bookings can be assigned'
                });
            }

            // Verify technician
            const technician = await User.findOne({
                _id: technicianId,
                role: 'technician'
            });

            if (!technician) {
                return res.status(404).json({
                    message: 'Technician not found'
                });
            }

            // Assign technician
            booking.technician = technician._id;
            booking.status = 'assigned';

            await booking.save();

            res.status(200).json({
                message: 'Technician assigned successfully',
                booking
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);

module.exports = router;