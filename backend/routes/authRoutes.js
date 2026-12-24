
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');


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
router.get('/profile', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'Access granted!',
        user: req.user
    });
});




module.exports = router;
