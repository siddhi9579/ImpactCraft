const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection (In-Memory Database)
const startServer = async () => {
  try {
    const mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected (In-Memory)');
    
    // Routes
    app.use('/api/tasks', require('./routes/tasks'));
    
    // Basic route
    app.get('/', (req, res) => {
      res.json({ message: 'Project Planner API is running!' });
    });
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
    
  } catch (error) {
    console.error('MongoDB connection error:', error);
  }
};

// CORRECTED Test data endpoint - 1-based days system for 10-day project
app.get('/create-test-data', async (req, res) => {
  try {
    const Task = require('./models/Task');
    
    console.log('🧪 Creating test data for 10-day project with 1-based days...');
    
    // Clear existing tasks
    await Task.deleteMany({});
    console.log('🗑️ Cleared existing tasks');
    
    // Create tasks that will result in exactly 10 working days:
    // Design: 3 days (Day 1-3)
    // Frontend: 4 days (Day 4-7) - starts after Design
    // Backend: 5 days (Day 4-8) - starts after Design  
    // Testing: 2 days (Day 9-10) - starts after both Frontend & Backend
    
    console.log('📝 Creating Design task (3 days)...');
    const design = await Task.create({
      name: 'Design',
      duration: 3,
      dependencies: [],
      startDate: 1, // Will be recalculated
      endDate: 3    // Will be recalculated
    });
    console.log(`✅ Created Design: ${design._id}`);
    
    console.log('📝 Creating Frontend task (4 days)...');
    const frontend = await Task.create({
      name: 'Frontend',
      duration: 4,
      dependencies: [design._id],
      startDate: 4, // Will be recalculated
      endDate: 7    // Will be recalculated
    });
    console.log(`✅ Created Frontend: ${frontend._id}, depends on Design`);
    
    console.log('📝 Creating Backend task (5 days)...');
    const backend = await Task.create({
      name: 'Backend',
      duration: 5,
      dependencies: [design._id],
      startDate: 4, // Will be recalculated
      endDate: 8    // Will be recalculated
    });
    console.log(`✅ Created Backend: ${backend._id}, depends on Design`);
    
    console.log('📝 Creating Testing task (2 days)...');
    const testing = await Task.create({
      name: 'Testing',
      duration: 2,
      dependencies: [frontend._id, backend._id],
      startDate: 9, // Will be recalculated
      endDate: 10   // Will be recalculated
    });
    console.log(`✅ Created Testing: ${testing._id}, depends on Frontend AND Backend`);
    
    console.log('🎯 EXPECTED SCHEDULE (1-based, 10 days total):');
    console.log('  • Design: Day 1-3 (3 days, no dependencies)');
    console.log('  • Frontend: Day 4-7 (4 days, depends on Design)');
    console.log('  • Backend: Day 4-8 (5 days, depends on Design)');
    console.log('  • Testing: Day 9-10 (2 days, depends on Frontend & Backend)');
    console.log('  📊 Total Project Duration: 10 days');
    
    console.log('✅ Test data created successfully with proper 1-based dependencies');
    
    res.json({ 
      message: 'Test data created successfully for 10-day project',
      tasks: [
        { name: 'Design', duration: 3, dependencies: [] },
        { name: 'Frontend', duration: 4, dependencies: ['Design'] },
        { name: 'Backend', duration: 5, dependencies: ['Design'] },
        { name: 'Testing', duration: 2, dependencies: ['Frontend', 'Backend'] }
      ],
      expectedSchedule: {
        Design: 'Day 1-3',
        Frontend: 'Day 4-7', 
        Backend: 'Day 4-8',
        Testing: 'Day 9-10'
      },
      totalProjectDays: 10
    });
    
  } catch (error) {
    console.error('❌ Error creating test data:', error);
    res.status(500).json({ 
      error: error.message,
      stack: error.stack 
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

startServer();