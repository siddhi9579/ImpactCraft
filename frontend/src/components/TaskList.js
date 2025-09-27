import React from 'react';
import { Trash2, Clock, Calendar } from 'lucide-react';

const TaskList = ({ tasks, onDeleteTask }) => {
  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold text-gray-800">Tasks Overview</h3>
      </div>
      
      <div className="divide-y">
        {tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Calendar size={48} className="mx-auto mb-4 opacity-50" />
            <p>No tasks added yet. Create your first task to get started!</p>
          </div>
        ) : (
          tasks.map((task) => (
            <div key={task._id} className="p-4 hover:bg-gray-50">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">{task.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {task.duration} days
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} />
                      Day {task.startDate} - {task.endDate}
                    </span>
                  </div>
                  
                  {task.dependencies && task.dependencies.length > 0 && (
                    <div className="mt-2">
                      <span className="text-sm text-gray-500">Depends on: </span>
                      <span className="text-sm text-blue-600">
                        {task.dependencies.map(dep => dep.name).join(', ')}
                      </span>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => onDeleteTask(task._id)}
                  className="text-red-500 hover:text-red-700 p-1 rounded"
                  title="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TaskList;