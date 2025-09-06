import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

// Import ALL routes
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';  // MISSING!
import testRoutes from './routes/tests.js';          // MISSING!
import subjectRoutes from './routes/subjects.js';    // MISSING!
import studentRoutes from './routes/students.js';    // MISSING!
import adminRoutes from './routes/admin.js';         // MISSING!

dotenv.config();

const app = express();

// CORS Configuration
app.use(cors({
  origin: [
    'http://localhost:3000',  // React default
    'http://localhost:5173',  // Vite default (YOUR FRONTEND!)
    'http://127.0.0.1:5173',  // Alternative localhost
    'http://localhost:4173',  // Vite preview
    'http://127.0.0.1:3000'   // Alternative React
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With', 
    'Content-Type', 
    'Accept',
    'Authorization',
    'Cache-Control'
  ]
}));

// Handle preflight requests explicitly
app.options('*', cors());

// Other middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log('Origin:', req.headers.origin);
  next();
});

// ALL ROUTES - Add all missing routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);  // Dashboard routes
app.use('/api/tests', testRoutes);           // Test CRUD routes
app.use('/api/subjects', subjectRoutes);     // Subject routes
app.use('/api/students', studentRoutes);     // Student routes (for marks entry)
app.use('/api/admin', adminRoutes);          // Admin routes

// Test route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Server is working!',
    cors: 'enabled',
    timestamp: new Date().toISOString()
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend server is running!',
    cors: 'CORS enabled for localhost:5173',
    routes: [
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/dashboard/student/:id',
      'GET /api/dashboard/teacher/:id',
      'GET /api/dashboard/admin',
      'GET /api/tests',
      'POST /api/tests',
      'PUT /api/tests/:id',
      'DELETE /api/tests/:id',
      'GET /api/subjects',
      'GET /api/students',
      'POST /api/tests/:id/marks'
    ]
  });
});

// 404 handler
app.use('*', (req, res) => {
  console.log('❌ Route not found:', req.method, req.originalUrl);
  res.status(404).json({ 
    message: `Route ${req.method} ${req.originalUrl} not found`,
    availableRoutes: [
      'GET /',
      'GET /api/test',
      'POST /api/auth/login',
      'POST /api/auth/register',
      'GET /api/dashboard/student/:id',
      'GET /api/dashboard/teacher/:id',
      'GET /api/dashboard/admin',
      'GET /api/tests',
      'POST /api/tests',
      'PUT /api/tests/:id',
      'DELETE /api/tests/:id',
      'GET /api/subjects',
      'GET /api/students',
      'POST /api/tests/:id/marks'
    ]
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({ 
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
});

// Database and server startup
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/placement_system';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    
    app.listen(PORT, () => {
      console.log('\n🎉 SERVER STARTED SUCCESSFULLY!');
      console.log('🌐 Server URL: http://localhost:' + PORT);
      console.log('🔗 CORS enabled for:');
      console.log('   - http://localhost:5173 (Vite)');
      console.log('   - http://localhost:3000 (React)');
      console.log('\n📋 Available endpoints:');
      console.log('🔐 Authentication:');
      console.log('   POST /api/auth/login');
      console.log('   POST /api/auth/register');
      console.log('\n📊 Dashboard:');
      console.log('   GET  /api/dashboard/student/:id');
      console.log('   GET  /api/dashboard/teacher/:id');
      console.log('   GET  /api/dashboard/admin');
      console.log('\n📝 Tests:');
      console.log('   GET    /api/tests');
      console.log('   POST   /api/tests');
      console.log('   PUT    /api/tests/:id');
      console.log('   DELETE /api/tests/:id');
      console.log('   POST   /api/tests/:id/marks');
      console.log('\n📚 Subjects:');
      console.log('   GET  /api/subjects');
      console.log('   POST /api/subjects');
      console.log('\n👥 Students:');
      console.log('   GET  /api/students');
      console.log('\n🔧 Testing:');
      console.log('   GET  /api/test');
      console.log('\n✅ Ready to accept requests from frontend!');
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err);
    process.exit(1);
  });
