const express = require('express');
const router = express.Router();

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
                problem,
                address,
                bookingDate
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

module.exports = router;