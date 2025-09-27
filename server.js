// // server.js - Complete Budget Tracker Backend (Fixed)
// const express = require('express');
// const cors = require('cors');
// const bodyParser = require('body-parser'); // Fixed: body-parser not bodyParser
// const mongoose = require('mongoose');
// const jwt = require('jsonwebtoken');
// const bcrypt = require('bcryptjs');
// require('dotenv').config(); // Fixed: Added require

// const app = express();
// const PORT = process.env.PORT || 3000;

// // ==============================================
// // MIDDLEWARE SETUP
// // ==============================================

// // CORS Configuration
// const corsOptions = {
//     origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://127.0.0.1:5500'],
//     methods: ['GET', 'POST', 'PUT', 'DELETE'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
//     credentials: true
// };

// app.use(cors(corsOptions));
// app.use(bodyParser.json());
// app.use(bodyParser.urlencoded({ extended: true }));

// // Request logging middleware
// app.use((req, res, next) => {
//     console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
//     next();
// });

// // ==============================================
// // DATABASE CONNECTION
// // ==============================================

// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/budget-tracker', {
//     useNewUrlParser: true,
//     useUnifiedTopology: true
// });

// mongoose.connection.on('connected', () => {
//     console.log('✅ Connected to MongoDB');
// });

// mongoose.connection.on('error', (err) => {
//     console.error('❌ MongoDB connection error:', err);
// });

// mongoose.connection.on('disconnected', () => {
//     console.log('📴 MongoDB disconnected');
// });

// // ==============================================
// // DATABASE MODELS
// // ==============================================

// // User Schema
// const userSchema = new mongoose.Schema({
//     name: { type: String, required: true, trim: true },
//     email: { type: String, required: true, unique: true, lowercase: true, trim: true },
//     password: { type: String, required: true, minlength: 6 },
//     isActive: { type: Boolean, default: true },
//     lastLogin: { type: Date },
//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now }
// });

// // Budget Schema
// const budgetSchema = new mongoose.Schema({
//     userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//     amount: { type: Number, required: true, min: 0 },
//     month: { type: Number, required: true, min: 1, max: 12 },
//     year: { type: Number, required: true },
//     currency: { type: String, default: 'USD' },
//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now }
// });

// // Expense Schema
// const expenseSchema = new mongoose.Schema({
//     userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
//     amount: { type: Number, required: true, min: 0 },
//     category: { 
//         type: String, 
//         required: true,
//         enum: [
//             'Food & Dining',
//             'Transportation',
//             'Shopping',
//             'Entertainment',
//             'Bills & Utilities',
//             'Healthcare',
//             'Travel',
//             'Other'
//         ]
//     },
//     description: { type: String, trim: true },
//     date: { type: Date, required: true },
//     tags: [{ type: String, trim: true }],
//     isRecurring: { type: Boolean, default: false },
//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now }
// });

// // Create indexes for better performance
// budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });
// expenseSchema.index({ userId: 1, date: -1 });
// expenseSchema.index({ userId: 1, category: 1 });

// // Models
// const User = mongoose.model('User', userSchema);
// const Budget = mongoose.model('Budget', budgetSchema);
// const Expense = mongoose.model('Expense', expenseSchema);

// // ==============================================
// // AUTHENTICATION MIDDLEWARE
// // ==============================================

// const authMiddleware = async (req, res, next) => {
//     try {
//         const token = req.header('Authorization')?.replace('Bearer ', '');
        
//         if (!token) {
//             return res.status(401).json({ 
//                 success: false, 
//                 error: 'Access denied. No token provided.' 
//             });
//         }
        
//         const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
//         // Check if user still exists
//         const user = await User.findById(decoded.userId).select('-password');
//         if (!user || !user.isActive) {
//             return res.status(401).json({ 
//                 success: false, 
//                 error: 'User not found or inactive.' 
//             });
//         }
        
//         req.userId = decoded.userId;
//         req.user = user;
//         next();
//     } catch (error) {
//         console.error('Auth Error:', error);
//         res.status(401).json({ 
//             success: false, 
//             error: 'Invalid token.' 
//         });
//     }
// };

// // ==============================================
// // UTILITY FUNCTIONS
// // ==============================================

// // Generate JWT Token
// const generateToken = (userId) => {
//     return jwt.sign(
//         { userId },
//         process.env.JWT_SECRET || 'your-secret-key',
//         { expiresIn: process.env.JWT_EXPIRE || '7d' }
//     );
// };

// // Get current month and year
// const getCurrentMonthYear = () => {
//     const now = new Date();
//     return {
//         month: now.getMonth() + 1,
//         year: now.getFullYear()
//     };
// };

// // ==============================================
// // AUTHENTICATION ROUTES
// // ==============================================

// // Register new user
// app.post('/api/auth/register', async (req, res) => {
//     try {
//         const { name, email, password } = req.body;
        
//         // Validation
//         if (!name || !email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Name, email, and password are required'
//             });
//         }
        
//         if (password.length < 6) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Password must be at least 6 characters long'
//             });
//         }
        
//         // Check if user already exists
//         const existingUser = await User.findOne({ email });
//         if (existingUser) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'User already exists with this email'
//             });
//         }
        
//         // Hash password
//         const saltRounds = 10;
//         const hashedPassword = await bcrypt.hash(password, saltRounds);
        
//         // Create new user
//         const user = new User({
//             name,
//             email,
//             password: hashedPassword
//         });
        
//         await user.save();
        
//         // Generate token
//         const token = generateToken(user._id);
        
//         res.status(201).json({
//             success: true,
//             message: 'User created successfully',
//             token,
//             user: {
//                 id: user._id,
//                 name: user.name,
//                 email: user.email,
//                 createdAt: user.createdAt
//             }
//         });
        
//     } catch (error) {
//         console.error('Register Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to create user'
//         });
//     }
// });

// // Login user
// app.post('/api/auth/login', async (req, res) => {
//     try {
//         const { email, password } = req.body;
        
//         // Validation
//         if (!email || !password) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Email and password are required'
//             });
//         }
        
//         // Find user
//         const user = await User.findOne({ email });
//         if (!user || !user.isActive) {
//             return res.status(401).json({
//                 success: false,
//                 error: 'Invalid email or password'
//             });
//         }
        
//         // Check password
//         const isValidPassword = await bcrypt.compare(password, user.password);
//         if (!isValidPassword) {
//             return res.status(401).json({
//                 success: false,
//                 error: 'Invalid email or password'
//             });
//         }
        
//         // Update last login
//         user.lastLogin = new Date();
//         await user.save();
        
//         // Generate token
//         const token = generateToken(user._id);
        
//         res.json({
//             success: true,
//             message: 'Login successful',
//             token,
//             user: {
//                 id: user._id,
//                 name: user.name,
//                 email: user.email,
//                 lastLogin: user.lastLogin
//             }
//         });
        
//     } catch (error) {
//         console.error('Login Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Login failed'
//         });
//     }
// });

// // Get user profile
// app.get('/api/auth/profile', authMiddleware, async (req, res) => {
//     try {
//         res.json({
//             success: true,
//             user: {
//                 id: req.user._id,
//                 name: req.user.name,
//                 email: req.user.email,
//                 createdAt: req.user.createdAt,
//                 lastLogin: req.user.lastLogin
//             }
//         });
//     } catch (error) {
//         console.error('Profile Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to get profile'
//         });
//     }
// });

// // ==============================================
// // BUDGET ROUTES (WITHOUT AUTH FOR TESTING)
// // ==============================================

// // Get budget for current month
// app.get('/api/budget', async (req, res) => {
//     try {
//         const { month, year } = getCurrentMonthYear();
        
//         res.json({
//             success: true,
//             budget: 1000, // Default budget for testing
//             month,
//             year
//         });
        
//     } catch (error) {
//         console.error('Get Budget Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to get budget'
//         });
//     }
// });

// // Set budget for current month
// app.post('/api/budget', async (req, res) => {
//     try {
//         const { amount } = req.body;
        
//         if (!amount || amount < 0) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Valid budget amount is required'
//             });
//         }
        
//         const { month, year } = getCurrentMonthYear();
        
//         res.json({
//             success: true,
//             message: 'Budget set successfully',
//             budget: amount,
//             month,
//             year
//         });
        
//     } catch (error) {
//         console.error('Set Budget Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to set budget'
//         });
//     }
// });

// // ==============================================
// // EXPENSE ROUTES (WITHOUT AUTH FOR TESTING)
// // ==============================================

// // Get expenses for current month
// app.get('/api/expenses', async (req, res) => {
//     try {
//         res.json({
//             success: true,
//             expenses: [],
//             count: 0,
//             period: {
//                 start: new Date(),
//                 end: new Date()
//             }
//         });
        
//     } catch (error) {
//         console.error('Get Expenses Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to get expenses'
//         });
//     }
// });

// // Add new expense
// app.post('/api/expenses', async (req, res) => {
//     try {
//         const { amount, category, description, date } = req.body;
        
//         if (!amount || amount <= 0) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Valid expense amount is required'
//             });
//         }
        
//         if (!category) {
//             return res.status(400).json({
//                 success: false,
//                 error: 'Expense category is required'
//             });
//         }
        
//         const expense = {
//             id: Date.now(),
//             amount,
//             category,
//             description: description || '',
//             date: date ? new Date(date) : new Date()
//         };
        
//         res.status(201).json({
//             success: true,
//             message: 'Expense added successfully',
//             expense
//         });
        
//     } catch (error) {
//         console.error('Add Expense Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to add expense'
//         });
//     }
// });

// // Delete expense
// app.delete('/api/expenses/:id', async (req, res) => {
//     try {
//         res.json({
//             success: true,
//             message: 'Expense deleted successfully'
//         });
        
//     } catch (error) {
//         console.error('Delete Expense Error:', error);
//         res.status(500).json({
//             success: false,
//             error: 'Failed to delete expense'
//         });
//     }
// });

// // ==============================================
// // HEALTH CHECK & INFO ROUTES
// // ==============================================

// // Health check
// app.get('/api/health', (req, res) => {
//     res.json({
//         success: true,
//         message: 'Budget Tracker API is running',
//         timestamp: new Date().toISOString(),
//         version: '1.0.0',
//         environment: process.env.NODE_ENV || 'development'
//     });
// });

// // API info
// app.get('/api/info', (req, res) => {
//     res.json({
//         success: true,
//         api: {
//             name: 'Budget Tracker API',
//             version: '1.0.0',
//             description: 'Smart budget tracking with expense prediction',
//             endpoints: {
//                 auth: ['/api/auth/register', '/api/auth/login', '/api/auth/profile'],
//                 budget: ['/api/budget'],
//                 expenses: ['/api/expenses', '/api/expenses/:id'],
//                 health: ['/api/health', '/api/info']
//             }
//         }
//     });
// });

// // ==============================================
// // ERROR HANDLING MIDDLEWARE
// // ==============================================

// // Global error handler
// app.use((err, req, res, next) => {
//     console.error('Global Error:', err);
//     res.status(500).json({
//         success: false,
//         error: 'Internal server error'
//     });
// });

// // 404 handler (fixed)
// app.use((req, res) => {
//     res.status(404).json({
//         success: false,
//         error: `Route ${req.method} ${req.originalUrl} not found`
//     });
// });

// // ==============================================
// // GRACEFUL SHUTDOWN
// // ==============================================

// process.on('SIGINT', async () => {
//     console.log('\n🛑 Shutting down server...');
    
//     try {
//         await mongoose.connection.close();
//         console.log('📴 Database connection closed');
//         process.exit(0);
//     } catch (error) {
//         console.error('❌ Error during shutdown:', error);
//         process.exit(1);
//     }
// });

// // ==============================================
// // START SERVER
// // ==============================================

// app.listen(PORT, () => {
//     console.log('🚀 Budget Tracker API Started');
//     console.log(`📍 Server: http://localhost:${PORT}`);
//     console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
//     console.log(`📊 Info: http://localhost:${PORT}/api/info`);
//     console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
//     console.log('⏰ Started at:', new Date().toISOString());
// });

// module.exports = app;
// server.js - Complete Budget Tracker Backend (Secured & Database Integrated)
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser'); 
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config(); 

const app = express();
const PORT = process.env.PORT || 3000;

// ==============================================
// MIDDLEWARE SETUP
// ==============================================

// CORS Configuration
const corsOptions = {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://127.0.0.1:5500'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

app.use(cors(corsOptions));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// ==============================================
// DATABASE CONNECTION
// ==============================================

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/budget-tracker', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
    console.log('✅ Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('📴 MongoDB disconnected');
});

// ==============================================
// DATABASE MODELS
// ==============================================

// User Schema
const userSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Budget Schema
const budgetSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    month: { type: Number, required: true, min: 1, max: 12 },
    year: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Expense Schema
const expenseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 0 },
    category: { 
        type: String, 
        required: true,
        // CRITICAL FIX: Ensure enum matches the frontend options exactly
        enum: [
            'Food & Dining',
            'Transportation',
            'Shopping',
            'Entertainment',
            'Bills & Utilities',
            'Healthcare',
            'Travel',
            'Other'
        ]
    },
    description: { type: String, trim: true },
    date: { type: Date, required: true },
    tags: [{ type: String, trim: true }],
    isRecurring: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Create indexes for better performance
budgetSchema.index({ userId: 1, month: 1, year: 1 }, { unique: true });
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

// Models
const User = mongoose.model('User', userSchema);
const Budget = mongoose.model('Budget', budgetSchema);
const Expense = mongoose.model('Expense', expenseSchema);

// ==============================================
// AUTHENTICATION MIDDLEWARE
// ==============================================

const authMiddleware = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                error: 'Access denied. No token provided.' 
            });
        }
        
        // Use the process.env.JWT_SECRET for verification
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key'); 
        
        // Check if user still exists
        const user = await User.findById(decoded.userId).select('-password');
        if (!user || !user.isActive) {
            return res.status(401).json({ 
                success: false, 
                error: 'User not found or inactive.' 
            });
        }
        
        req.userId = decoded.userId;
        req.user = user;
        next();
    } catch (error) {
        console.error('Auth Error:', error);
        res.status(401).json({ 
            success: false, 
            error: 'Invalid token.' 
        });
    }
};

// ==============================================
// UTILITY FUNCTIONS
// ==============================================

// Generate JWT Token
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
};

// Get current month and year
const getCurrentMonthYear = (date = new Date()) => {
    return {
        month: date.getMonth() + 1,
        year: date.getFullYear()
    };
};

// ==============================================
// AUTHENTICATION ROUTES (No changes needed)
// ==============================================

// Register new user
app.post('/api/auth/register', async (req, res) => {
    // ... (Your existing registration logic)
    try {
        const { name, email, password } = req.body;
        
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: 'Name, email, and password are required' });
        }
        
        if (password.length < 6) {
            return res.status(400).json({ success: false, error: 'Password must be at least 6 characters long' });
        }
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'User already exists with this email' });
        }
        
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        
        const user = new User({ name, email, password: hashedPassword });
        await user.save();
        
        const token = generateToken(user._id);
        
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            token,
            user: { id: user._id, name: user.name, email: user.email, createdAt: user.createdAt }
        });
        
    } catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({ success: false, error: 'Failed to create user' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    // ... (Your existing login logic)
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }
        
        const user = await User.findOne({ email });
        if (!user || !user.isActive) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ success: false, error: 'Invalid email or password' });
        }
        
        user.lastLogin = new Date();
        await user.save();
        
        const token = generateToken(user._id);
        
        res.json({
            success: true,
            message: 'Login successful',
            token,
            user: { id: user._id, name: user.name, email: user.email, lastLogin: user.lastLogin }
        });
        
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, error: 'Login failed' });
    }
});

// Get user profile
app.get('/api/auth/profile', authMiddleware, async (req, res) => {
    // ... (Your existing profile logic)
    try {
        res.json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                createdAt: req.user.createdAt,
                lastLogin: req.user.lastLogin
            }
        });
    } catch (error) {
        console.error('Profile Error:', error);
        res.status(500).json({ success: false, error: 'Failed to get profile' });
    }
});

// ==============================================
// BUDGET ROUTES (SECURED & DATABASE INTEGRATED)
// ==============================================

// Get budget for current month (SECURED)
app.get('/api/budget', authMiddleware, async (req, res) => {
    try {
        const { month, year } = getCurrentMonthYear();
        
        const budgetDoc = await Budget.findOne({ 
            userId: req.userId, 
            month, 
            year 
        });

        res.json({
            success: true,
            // If budgetDoc exists, use its amount, otherwise default to 0
            budget: budgetDoc ? budgetDoc.amount : 0, 
            month,
            year
        });
        
    } catch (error) {
        console.error('Get Budget Error:', error);
        res.status(500).json({ success: false, error: 'Failed to get budget' });
    }
});

// Set budget for current month (SECURED)
app.post('/api/budget', authMiddleware, async (req, res) => {
    try {
        const { amount } = req.body;
        
        if (amount === undefined || amount === null || amount < 0) {
            return res.status(400).json({ success: false, error: 'Valid budget amount is required' });
        }
        
        const { month, year } = getCurrentMonthYear();
        
        // Find and update the budget for the current month/year, or create it if it doesn't exist
        const budgetDoc = await Budget.findOneAndUpdate(
            { userId: req.userId, month, year },
            { amount, userId: req.userId, month, year, updatedAt: new Date() }, // Set the new amount and update timestamp
            { new: true, upsert: true, runValidators: true } // Return new doc, create if needed, validate fields
        );
        
        res.json({
            success: true,
            message: 'Budget set successfully',
            budget: budgetDoc.amount,
            _id: budgetDoc._id,
            month,
            year
        });
        
    } catch (error) {
        console.error('Set Budget Error:', error);
        res.status(500).json({ success: false, error: 'Failed to set budget' });
    }
});

// ==============================================
// EXPENSE ROUTES (SECURED & DATABASE INTEGRATED)
// ==============================================

// Get expenses for current month (SECURED)
app.get('/api/expenses', authMiddleware, async (req, res) => {
    try {
        const { month, year } = getCurrentMonthYear();
        
        // Calculate start and end dates for the current month
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0, 23, 59, 59, 999); // Last day of the month

        const expenses = await Expense.find({
            userId: req.userId,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: -1 }); // Sort by newest first

        res.json({
            success: true,
            expenses: expenses,
            count: expenses.length,
            period: { start: startDate, end: endDate }
        });
        
    } catch (error) {
        console.error('Get Expenses Error:', error);
        res.status(500).json({ success: false, error: 'Failed to get expenses' });
    }
});

// Add new expense (SECURED)
app.post('/api/expenses', authMiddleware, async (req, res) => {
    try {
        const { amount, category, description, date } = req.body;
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, error: 'Valid expense amount is required' });
        }
        
        if (!category) {
            return res.status(400).json({ success: false, error: 'Expense category is required' });
        }
        
        const expenseDoc = new Expense({
            userId: req.userId,
            amount,
            category,
            description: description || 'No description',
            date: date ? new Date(date) : new Date()
        });
        
        await expenseDoc.save();
        
        res.status(201).json({
            success: true,
            message: 'Expense added successfully',
            expense: expenseDoc // Return the saved document with _id
        });
        
    } catch (error) {
        console.error('Add Expense Error:', error);
        if (error.name === 'ValidationError') {
             return res.status(400).json({ success: false, error: error.message });
        }
        res.status(500).json({ success: false, error: 'Failed to add expense' });
    }
});

// Delete expense (SECURED)
app.delete('/api/expenses/:id', authMiddleware, async (req, res) => {
    try {
        const expenseId = req.params.id;

        const result = await Expense.findOneAndDelete({ 
            _id: expenseId, 
            userId: req.userId // Ensure user can only delete their own expenses
        });
        
        if (!result) {
            return res.status(404).json({ success: false, error: 'Expense not found or does not belong to user' });
        }

        res.json({
            success: true,
            message: 'Expense deleted successfully'
        });
        
    } catch (error) {
        console.error('Delete Expense Error:', error);
        res.status(500).json({ success: false, error: 'Failed to delete expense' });
    }
});

// ==============================================
// HEALTH CHECK & INFO ROUTES (No changes needed)
// ==============================================

// Health check
app.get('/api/health', (req, res) => {
    // ... (Your existing health check logic)
    res.json({
        success: true,
        message: 'Budget Tracker API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: process.env.NODE_ENV || 'development'
    });
});

// API info
app.get('/api/info', (req, res) => {
    // ... (Your existing info logic)
    res.json({
        success: true,
        api: {
            name: 'Budget Tracker API',
            version: '1.0.0',
            description: 'Smart budget tracking with expense prediction',
            endpoints: {
                auth: ['/api/auth/register', '/api/auth/login', '/api/auth/profile'],
                budget: ['/api/budget'],
                expenses: ['/api/expenses', '/api/expenses/:id'],
                health: ['/api/health', '/api/info']
            }
        }
    });
});

// ==============================================
// ERROR HANDLING MIDDLEWARE (No changes needed)
// ==============================================

// Global error handler
app.use((err, req, res, next) => {
    // ... (Your existing global error handler)
    console.error('Global Error:', err);
    res.status(500).json({ success: false, error: 'Internal server error' });
});

// 404 handler (fixed)
app.use((req, res) => {
    // ... (Your existing 404 handler)
    res.status(404).json({ success: false, error: `Route ${req.method} ${req.originalUrl} not found` });
});

// ==============================================
// GRACEFUL SHUTDOWN (No changes needed)
// ==============================================

process.on('SIGINT', async () => {
    // ... (Your existing shutdown logic)
    console.log('\n🛑 Shutting down server...');
    
    try {
        await mongoose.connection.close();
        console.log('📴 Database connection closed');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error during shutdown:', error);
        process.exit(1);
    }
});

// ==============================================
// START SERVER (No changes needed)
// ==============================================

app.listen(PORT, () => {
    console.log('🚀 Budget Tracker API Started');
    console.log(`📍 Server: http://localhost:${PORT}`);
    console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
    console.log(`📊 Info: http://localhost:${PORT}/api/info`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('⏰ Started at:', new Date().toISOString());
});

module.exports = app;
