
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
            console.log("BOOKING BODY:", req.body);

            const {
                appliance,
                issueDescription,
                serviceAddress,
                preferredDate
            } = req.body;

            // Validate required fields
            if (!appliance || !issueDescription || !serviceAddress || !preferredDate) {
                return res.status(400).json({
                    message: 'Please provide all booking details'
                });
            }

            // Validate date format
            const datePattern = /^\d{4}-\d{2}-\d{2}$/;

            if (!datePattern.test(preferredDate)) {
                return res.status(400).json({
                    message: 'Invalid date format. Use YYYY-MM-DD'
                });
            }

            // Validate actual calendar date
            const [year, month, day] = preferredDate.split('-').map(Number);

            const selectedDate = new Date(year, month - 1, day);

            if (
                selectedDate.getFullYear() !== year ||
                selectedDate.getMonth() !== month - 1 ||
                selectedDate.getDate() !== day
            ) {
                return res.status(400).json({
                    message: 'Invalid booking date'
                });
            }

            // Prevent past dates
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                return res.status(400).json({
                    message: 'Booking date cannot be in the past'
                });
            }

            // Create booking in MongoDB
            const booking = await Booking.create({
                customer: req.user.id,
                appliance,
                issueDescription,
                serviceAddress,
                preferredDate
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


// Customer cancels their booking
router.patch(
    '/:id/cancel',
    authMiddleware,
    roleMiddleware('customer'),
    async (req, res) => {
        try {
            const { id } = req.params;

            // Validate booking ID
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'Invalid booking ID'
                });
            }

            // Find booking
            const booking = await Booking.findById(id);

            if (!booking) {
                return res.status(404).json({
                    message: 'Booking not found'
                });
            }

            // Verify booking ownership
            if (booking.customer.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'You cannot cancel another customer\'s booking'
                });
            }

            // Only pending bookings can be cancelled
            if (booking.status !== 'pending') {
                return res.status(400).json({
                    message: 'Only pending bookings can be cancelled'
                });
            }

            // Update booking status
            booking.status = 'cancelled';

            await booking.save();

            res.status(200).json({
                message: 'Booking cancelled successfully',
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


// Technician views assigned bookings
router.get(
    '/my-assignments',
    authMiddleware,
    roleMiddleware('technician'),
    async (req, res) => {
        try {
            const bookings = await Booking.find({
                technician: req.user.id
            });

            res.status(200).json({
                message: 'Assigned bookings fetched successfully',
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


// Technician updates booking status
router.patch(
    '/:id/status',
    authMiddleware,
    roleMiddleware('technician'),
    async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            // Validate booking ID
            if (!mongoose.Types.ObjectId.isValid(id)) {
                return res.status(400).json({
                    message: 'Invalid booking ID'
                });
            }

            // Validate status
            if (!['in-progress', 'completed'].includes(status)) {
                return res.status(400).json({
                    message: 'Invalid booking status'
                });
            }

            // Find booking
            const booking = await Booking.findById(id);

            if (!booking) {
                return res.status(404).json({
                    message: 'Booking not found'
                });
            }

            // Verify technician ownership
            if (!booking.technician || booking.technician.toString() !== req.user.id) {
                return res.status(403).json({
                    message: 'You are not assigned to this booking'
                });
            }

            // Validate status transition
            if (
                !(
                    (booking.status === 'assigned' && status === 'in-progress') ||
                    (booking.status === 'in-progress' && status === 'completed')
                )
            ) {
                return res.status(400).json({
                    message: 'Invalid status transition'
                });
            }

            // Update booking status
            booking.status = status;

            await booking.save();

            res.status(200).json({
                message: 'Booking status updated successfully',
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
