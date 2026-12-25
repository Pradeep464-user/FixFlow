
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');


const User = require('../models/user');



router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // 1. Validate input
        if (!name || !email || !password || !role) {
            return res.status(400).json({
                message: 'Please provide name, email, password and role'
            });
        }

        // 2. Allow only customer and technician registration
        if (!['customer', 'technician'].includes(role)) {
            return res.status(403).json({
                message: 'Invalid registration role'
            });
        }

        // 3. Check existing email
        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Set approval status
        const approvalStatus =
            role === 'technician' ? 'pending' : 'approved';

        // 6. Create user
        const newUser = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role,
            approvalStatus
        });

        // 7. Send response
        res.status(201).json({
            message: role === 'technician'
                ? 'Registration successful. Please wait for admin approval.'
                : 'Customer registered successfully',

            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                approvalStatus: newUser.approvalStatus
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
});


router.post('/login', async (req, res) => {
    try {
        // 1. Extract email and password
        const { email, password, role } = req.body;

        // 2. Validate input
        if (!email || !password) {
            return res.status(400).json({
                message: 'Please provide email and password'
            });
        }

        // 3. Find user
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // 4. Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        if (role && user.role !== role) {
            return res.status(403).json({
                message: 'Please select the correct account type'
            });
        }
        // Check technician approval
        if (user.role === 'technician' && user.approvalStatus !== 'approved') {
            return res.status(403).json({
                message: user.approvalStatus === 'pending'
                ? 'Your account is waiting for admin approval'
                : 'Your technician account has been rejected'
            });
        }

        // 5. Generate JWT
        const token = jwt.sign(
            { id: user._id,
                role: user.role 
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // 6. Send response
        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                approvalStatus: user.approvalStatus
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
}); 

// Get all technicians waiting for admin approval
router.get(
    '/pending-technicians',
    authMiddleware,
    roleMiddleware('admin'),
    async (req, res) => {
        try {
            const pendingTechnicians = await User.find({
                role: 'technician',
                approvalStatus: 'pending'
            }).select('-password');

            res.status(200).json({
                count: pendingTechnicians.length,
                technicians: pendingTechnicians
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);

// Approve or reject a technician
router.patch(
    '/technicians/:id/approval',
    authMiddleware,
    roleMiddleware('admin'),
    async (req, res) => {
        try {
            const { status } = req.body;
            const { id } = req.params;

            // Validate approval status
            if (!['approved', 'rejected'].includes(status)) {
                return res.status(400).json({
                    message: 'Status must be approved or rejected'
                });
            }

            // Find technician
            const technician = await User.findOne({
                _id: id,
                role: 'technician'
            });

            if (!technician) {
                return res.status(404).json({
                    message: 'Technician not found'
                });
            }

            // Allow decisions only for pending accounts
            if (technician.approvalStatus !== 'pending') {
                return res.status(400).json({
                    message: 'This technician account has already been processed'
                });
            }

            technician.approvalStatus = status;
            await technician.save();

            res.status(200).json({
                message: `Technician ${status} successfully`,
                technician: {
                    id: technician._id,
                    name: technician.name,
                    email: technician.email,
                    approvalStatus: technician.approvalStatus
                }
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                message: 'Server error'
            });
        }
    }
);


// GET logged-in user's profile
router.get('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.status(200).json({
            message: 'Profile fetched successfully',
            user
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
});


// UPDATE logged-in user's profile
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const { name, phone, address, experience, availability } = req.body;

        // Common profile fields
        if (name !== undefined) {
            if (typeof name !== 'string' || !name.trim()) {
                return res.status(400).json({
                    message: 'Please provide a valid name'
                });
            }

            user.name = name.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== 'string') {
                return res.status(400).json({
                    message: 'Invalid phone number'
                });
            }

            user.phone = phone.trim();
        }

        // Address can be updated by customers and technicians
        if (address !== undefined) {
            if (
                !address ||
                typeof address !== 'object' ||
                Array.isArray(address)
            ) {
                return res.status(400).json({
                    message: 'Invalid address'
                });
            }

            const allowedAddressFields = [
                'house',
                'street',
                'area',
                'city',
                'pincode'
            ];

            for (const field of Object.keys(address)) {
                if (!allowedAddressFields.includes(field)) {
                    return res.status(400).json({
                        message: `Invalid address field: ${field}`
                    });
                }

                if (typeof address[field] !== 'string') {
                    return res.status(400).json({
                        message: `Invalid value for ${field}`
                    });
                }
            }

            user.address = {
                ...user.address.toObject(),
                ...address
            };
        }

        // Technician-only fields
        if (user.role === 'technician') {

            if (experience !== undefined) {
                const years = Number(experience);

                if (!Number.isFinite(years) || years < 0) {
                    return res.status(400).json({
                        message: 'Experience must be a valid non-negative number'
                    });
                }

                user.experience = years;
            }

            if (availability !== undefined) {
                if (typeof availability !== 'boolean') {
                    return res.status(400).json({
                        message: 'Availability must be true or false'
                    });
                }

                user.availability = availability;
            }
        } else if (
            experience !== undefined ||
            availability !== undefined
        ) {
            return res.status(403).json({
                message: 'Only technicians can update these fields'
            });
        }

        await user.save();

        const updatedUser = await User.findById(user._id).select('-password');

        res.status(200).json({
            message: 'Profile updated successfully',
            user: updatedUser
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Server error'
        });
    }
});





module.exports = router;
