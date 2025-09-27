import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

const TaskForm = ({ tasks, onAddTask, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    duration: 1,
    dependencies: []
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name.trim()) {
      onAddTask(formData);
      setFormData({ name: '', duration: 1, dependencies: [] });
    }
  };

  const toggleDependency = (taskId) => {
    const deps = formData.dependencies.includes(taskId)
      ? formData.dependencies.filter(id => id !== taskId)
      : [...formData.dependencies, taskId];
    setFormData({ ...formData, dependencies: deps });
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md border">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Add New Task</h3>
        <button
          onClick={onCancel}
          className="text-gray-500 hover:text-gray-700"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Task Name
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter task name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duration (days)
          </label>
          <input
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            required
          />
        </div>

        {tasks.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dependencies
            </label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {tasks.map((task) => (
                <label key={task._id} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={formData.dependencies.includes(task._id)}
                    onChange={() => toggleDependency(task._id)}
                    className="mr-2 rounded"
                  />
                  <span className="text-sm text-gray-700">{task.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={16} />
            Add Task
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default TaskForm;