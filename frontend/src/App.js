import React, { useState, useEffect } from 'react';
import { Plus, Calendar, BarChart3, RefreshCw, AlertCircle } from 'lucide-react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import GanttChart from './components/GanttChart';
import { taskAPI } from './services/api';
import './App.css';

function App() {
  const [tasks, setTasks] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Fetching tasks from API...');
      const fetchedTasks = await taskAPI.getAllTasks();
      console.log('✅ Tasks fetched successfully:', fetchedTasks);
      setTasks(fetchedTasks);
    } catch (err) {
      console.error('❌ Error fetching tasks:', err);
      setError('Failed to load tasks. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTask = async (taskData) => {
    try {
      setError(null);
      console.log('🆕 Adding new task:', taskData);
      
      // Create the task
      await taskAPI.createTask(taskData);
      console.log('✅ Task created successfully');
      
      // Refresh tasks list (which will auto-calculate schedules)
      await fetchTasks();
      
      setShowTaskForm(false);
      console.log('📊 Task list refreshed with new schedule');
    } catch (err) {
      console.error('❌ Error adding task:', err);
      setError('Failed to add task. Please try again.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      setError(null);
      console.log('🗑️ Deleting task:', taskId);
      
      await taskAPI.deleteTask(taskId);
      console.log('✅ Task deleted successfully');
      
      // Refresh tasks list to recalculate schedules
      await fetchTasks();
      console.log('📊 Task list refreshed after deletion');
    } catch (err) {
      console.error('❌ Error deleting task:', err);
      setError('Failed to delete task. Please try again.');
    }
  };

  const handleRecalculateSchedule = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Manually recalculating schedule...');
      
      const result = await taskAPI.calculateSchedule();
      console.log('✅ Schedule recalculated:', result);
      
      setTasks(result.tasks || result);
    } catch (err) {
      console.error('❌ Error recalculating schedule:', err);
      setError('Failed to recalculate schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const createTestData = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🧪 Creating test data...');
      
      // Create test data by calling the test endpoint
      const response = await fetch('http://localhost:5000/create-test-data');
      if (!response.ok) {
        throw new Error('Failed to create test data');
      }
      
      // Refresh tasks
      await fetchTasks();
      console.log('✅ Test data created successfully');
    } catch (err) {
      console.error('❌ Error creating test data:', err);
      setError('Failed to create test data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="animate-spin mx-auto mb-4" size={48} />
          <p className="text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Calendar className="text-blue-600" size={32} />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Project Planner
                </h1>
                <p className="text-sm text-gray-600">
                  Manage tasks with dependencies and view Gantt timeline
                </p>
              </div>
            </div>
            
            <div className="flex gap-3">
              {tasks.length === 0 && (
                <button
                  onClick={createTestData}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                >
                  <BarChart3 size={16} />
                  Load Test Data
                </button>
              )}
              
              <button
                onClick={handleRecalculateSchedule}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                title="Recalculate all task schedules"
              >
                <RefreshCw size={16} />
                Recalculate
              </button>
              
              <button
                onClick={() => setShowTaskForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus size={16} />
                Add Task
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Error Display */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center gap-3">
            <AlertCircle className="text-red-500 flex-shrink-0" size={20} />
            <p className="text-red-700">{error}</p>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Task Form */}
          {showTaskForm && (
            <TaskForm
              tasks={tasks}
              onAddTask={handleAddTask}
              onCancel={() => setShowTaskForm(false)}
            />
          )}

          {/* Task List */}
          <TaskList 
            tasks={tasks} 
            onDeleteTask={handleDeleteTask}
          />

          {/* Gantt Chart */}
          <GanttChart tasks={tasks} />
        </div>
      </main>
    </div>
  );
}

export default App;