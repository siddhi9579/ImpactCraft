// CORRECTED tasks.js with proper 0-based day system
const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// CORRECTED Calculate schedule function - 0-based days system
const calculateSchedule = (tasks) => {
  console.log('📊 Starting schedule calculation with 0-based day system...');
  
  const taskMap = new Map();
  const visited = new Set();
  const calculating = new Set();
  
  // Initialize task map
  tasks.forEach(task => {
    const taskId = task._id.toString();
    taskMap.set(taskId, {
      ...task.toObject(),
      startDate: 0, // Start from Day 0
      endDate: 0
    });
  });

  const calculateTaskSchedule = (taskId) => {
    console.log(`🔍 Calculating schedule for task: ${taskId}`);
    
    // If already calculated, return the cached result
    if (visited.has(taskId)) {
      const task = taskMap.get(taskId);
      console.log(`✅ Task ${task.name} already calculated: Day ${task.startDate}-${task.endDate}`);
      return task;
    }
    
    // Check for circular dependency
    if (calculating.has(taskId)) {
      console.error(`🔄 Circular dependency detected for task: ${taskId}`);
      const task = taskMap.get(taskId);
      task.startDate = 0;
      task.endDate = task.duration; // Circular dependency fallback
      return task;
    }
    
    calculating.add(taskId);
    const task = taskMap.get(taskId);
    
    if (!task) {
      console.error(`❌ Task not found: ${taskId}`);
      calculating.delete(taskId);
      return null;
    }
    
    let earliestStart = 0; // Projects start from Day 0
    
    // Calculate earliest start based on dependencies
    if (task.dependencies && task.dependencies.length > 0) {
      console.log(`📋 Task ${task.name} has ${task.dependencies.length} dependencies`);
      
      for (const depId of task.dependencies) {
        const depIdStr = depId.toString();
        console.log(`🔗 Processing dependency: ${depIdStr}`);
        
        // Recursively calculate dependency's schedule first
        const depTask = calculateTaskSchedule(depIdStr);
        if (depTask) {
          console.log(`📅 Dependency ${depTask.name} ends at day ${depTask.endDate}`);
          
          // KEY LOGIC: Task starts the day AFTER dependency ends
          // If dependency ends on Day 2, this task starts on Day 3
          earliestStart = Math.max(earliestStart, depTask.endDate + 1);
        } else {
          console.warn(`⚠️ Dependency ${depIdStr} not found`);
        }
      }
    } else {
      console.log(`🎯 Task ${task.name} has no dependencies - starts at Day 0`);
      earliestStart = 0;
    }
    
    // Set the task schedule  
    task.startDate = earliestStart;
    task.endDate = earliestStart + task.duration; // End date is inclusive of duration span
    
    console.log(`✅ Task ${task.name} scheduled: Day ${task.startDate}-${task.endDate} (${task.duration} days)`);
    
    // Mark as calculated and remove from calculating set
    visited.add(taskId);
    calculating.delete(taskId);
    taskMap.set(taskId, task);
    
    return task;
  };
  
  // Calculate schedule for all tasks
  console.log('🎬 Processing all tasks...');
  tasks.forEach(task => {
    const taskId = task._id.toString();
    if (!visited.has(taskId)) {
      console.log(`🚀 Processing task: ${task.name}`);
      calculateTaskSchedule(taskId);
    }
  });
  
  // Get final result sorted by start date
  const result = Array.from(taskMap.values()).sort((a, b) => {
    if (a.startDate === b.startDate) {
      return a.name.localeCompare(b.name);
    }
    return a.startDate - b.startDate;
  });
  
  console.log('🎯 EXPECTED SCHEDULE (0-based days):');
  console.log('Expected: Design(0-2) → Frontend(3-6), Backend(3-7) → Testing(8-9)');
  console.log('Actual calculated:');
  result.forEach((task, index) => {
    const deps = task.dependencies && task.dependencies.length > 0 
      ? ` (depends on: ${task.dependencies.map(depId => {
          const depTask = taskMap.get(depId.toString());
          return depTask ? depTask.name : 'Unknown';
        }).join(', ')})`
      : ' (no dependencies)';
    
    console.log(`  ${index + 1}. ${task.name}: Day ${task.startDate}-${task.endDate} (${task.duration} days)${deps}`);
  });
  
  return result;
};

// ===== ROUTES =====

// GET all tasks with FORCED scheduling
router.get('/', async (req, res) => {
  try {
    console.log('🔍 GET /tasks called');
    const tasks = await Task.find().populate('dependencies');
    
    if (tasks.length === 0) {
      console.log('📋 No tasks found');
      return res.json([]);
    }
    
    console.log('📋 Raw tasks from database:');
    tasks.forEach((task, index) => {
      console.log(`  ${index + 1}. ${task.name}: Duration=${task.duration}, Dependencies=${task.dependencies.length}`);
      if (task.dependencies.length > 0) {
        const depNames = task.dependencies.map(dep => dep.name).join(', ');
        console.log(`     Depends on: ${depNames}`);
      }
    });
    
    // Calculate schedule with 0-based system
    console.log('📊 Calculating schedule...');
    const scheduledTasks = calculateSchedule(tasks);
    
    console.log('📅 Sending calculated schedule to frontend');
    res.json(scheduledTasks);
  } catch (error) {
    console.error('❌ Error in GET /tasks:', error);
    res.status(500).json({ message: error.message });
  }
});

// POST recalculate schedule
router.post('/recalculate', async (req, res) => {
  try {
    console.log('📊 POST /tasks/recalculate called');
    
    const tasks = await Task.find().populate('dependencies');
    
    if (tasks.length === 0) {
      return res.json({ message: 'No tasks to recalculate', tasks: [] });
    }
    
    console.log('📊 Recalculating schedule for all tasks...');
    const scheduledTasks = calculateSchedule(tasks);
    
    console.log('✅ Schedule recalculation completed');
    res.json({ 
      message: 'Schedule recalculated successfully', 
      tasks: scheduledTasks 
    });
  } catch (error) {
    console.error('❌ Error in POST /tasks/recalculate:', error);
    res.status(500).json({ message: error.message });
  }
});

// POST create new task
router.post('/', async (req, res) => {
  try {
    const { name, duration, dependencies = [] } = req.body;
    console.log('🆕 Creating task:', { name, duration, dependencies });
    
    // Validate dependencies exist
    if (dependencies.length > 0) {
      const validDependencies = await Task.find({ _id: { $in: dependencies } });
      if (validDependencies.length !== dependencies.length) {
        return res.status(400).json({ message: 'One or more dependencies do not exist' });
      }
    }
    
    const task = new Task({
      name,
      duration,
      dependencies,
      startDate: 0, // Will be calculated
      endDate: duration // Will be recalculated
    });
    
    const savedTask = await task.save();
    console.log('✅ Task created:', savedTask.name);
    res.status(201).json(savedTask);
  } catch (error) {
    console.error('❌ Error creating task:', error);
    res.status(400).json({ message: error.message });
  }
});

// PUT update task  
router.put('/:id', async (req, res) => {
  try {
    const { name, duration, dependencies = [] } = req.body;
    
    // Validate dependencies exist
    if (dependencies.length > 0) {
      const validDependencies = await Task.find({ _id: { $in: dependencies } });
      if (validDependencies.length !== dependencies.length) {
        return res.status(400).json({ message: 'One or more dependencies do not exist' });
      }
    }
    
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { name, duration, dependencies },
      { new: true, runValidators: true }
    ).populate('dependencies');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    console.log('✅ Task updated:', task.name);
    res.json(task);
  } catch (error) {
    console.error('❌ Error updating task:', error);
    res.status(400).json({ message: error.message });
  }
});

// DELETE task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    // Remove this task from other tasks' dependencies
    await Task.updateMany(
      { dependencies: req.params.id },
      { $pull: { dependencies: req.params.id } }
    );
    
    console.log(`🗑️ Task ${task.name} deleted and removed from dependencies`);
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('❌ Error deleting task:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET single task - MUST BE LAST
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('dependencies');
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    console.error('❌ Error fetching task:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;