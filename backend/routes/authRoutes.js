
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const User = require('../models/user');




router.post('/register', async (req, res) => {
    try {
        // 1. Extract data
        const { name, email, password } = req.body;

        // 2. Validate input
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Please provide name, email and password'
            });
        }

        // 3. Check existing email
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // 4. Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // 5. Create user
        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // 6. Generate JWT
        const token = jwt.sign(
            { id: newUser._id,
                role: newUser.role
             },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // 7. Send response
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email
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
        const { email, password } = req.body;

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
                role: user.role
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

router.get(
    '/admin-test',
    authMiddleware,
    roleMiddleware('admin'),
    (req, res) => {
        res.status(200).json({
            message: 'Welcome Admin!'
        });
    }
);

router.get(
    '/technician-test',
    authMiddleware,
    roleMiddleware('technician'),
    (req, res) => {
        res.status(200).json({
            message: 'Welcome Technician!'
        });
    }
);


module.exports = router;
