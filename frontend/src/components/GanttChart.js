import React from 'react';
import { BarChart3, Clock } from 'lucide-react';

const GanttChart = ({ tasks }) => {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <BarChart3 size={48} className="mx-auto mb-4 text-gray-400" />
        <p className="text-gray-500">No tasks to display in Gantt chart</p>
      </div>
    );
  }

  // Calculate start dates based on dependencies
  const calculateTaskSchedule = (task) => {
    if (!task.dependencies || task.dependencies.length === 0) {
      // Tasks with no dependencies start at day 0
      return {
        ...task,
        startDate: 0,
        endDate: task.duration
      };
    }

    // Find the latest end date among dependencies
    const maxDependencyEnd = Math.max(
      ...task.dependencies.map(dep => {
        const dependencyTask = tasks.find(t => t._id === dep._id);
        if (!dependencyTask) return 0;
        // Recursively calculate dependency schedule if needed
        const scheduled = calculateTaskSchedule(dependencyTask);
        return scheduled.endDate;
      })
    );

    // Task starts after all dependencies end
    return {
      ...task,
      startDate: maxDependencyEnd,
      endDate: maxDependencyEnd + task.duration
    };
  };

  // Process all tasks to calculate their schedules
  const scheduledTasks = tasks.map(task => calculateTaskSchedule(task));

  // Calculate chart dimensions
  const maxEndDate = Math.max(...scheduledTasks.map(task => task.endDate));
  const totalDays = maxEndDate;

  // Task colors
  const taskColors = [
    '#3B82F6', // Blue
    '#EF4444', // Red  
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
    '#EC4899', // Pink
    '#6B7280', // Gray
  ];

  const dayWidth = 80;
  const chartWidth = (totalDays + 1) * dayWidth;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b bg-gray-50">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
          <BarChart3 size={20} />
          Project Gantt Chart
        </h3>
        <p className="text-sm text-gray-600">Visual timeline showing when each task starts and ends</p>
      </div>

      <div className="p-6 overflow-x-auto">
        {/* Timeline Header */}
        <div className="flex mb-4">
          <div className="w-60 flex-shrink-0 pr-4">
            <h4 className="font-semibold text-gray-700">Task Name</h4>
          </div>
          <div className="flex" style={{ minWidth: chartWidth + 'px' }}>
            {Array.from({ length: totalDays + 1 }, (_, i) => (
              <div 
                key={i} 
                className="text-xs text-center text-gray-600 font-medium border-r border-gray-200"
                style={{ width: dayWidth + 'px', minWidth: dayWidth + 'px' }}
              >
                <div className="py-2 bg-gray-100 border-b">
                  Day {i}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Task Rows */}
        <div className="space-y-4">
          {scheduledTasks.map((task, index) => {
            const color = taskColors[index % taskColors.length];
            const startDay = task.startDate;
            const endDay = task.endDate;
            const duration = task.duration;
            const startPixel = startDay * dayWidth;
            const durationPixel = duration * dayWidth;
            
            return (
              <div key={task._id} className="flex items-center">
                {/* Task Name Column */}
                <div className="w-60 flex-shrink-0 pr-4">
                  <div className="text-sm font-medium text-gray-900">
                    {task.name}
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <Clock size={12} />
                    {task.duration} days
                  </div>
                  <div className="text-xs text-blue-600">
                    Day {startDay}-{endDay}
                  </div>
                  {task.dependencies?.length > 0 && (
                    <div className="text-xs text-orange-600 mt-1">
                      Depends on: {task.dependencies.map(d => d.name).join(', ')}
                    </div>
                  )}
                </div>

                {/* Chart Area */}
                <div 
                  className="relative h-12 bg-gray-50 border rounded"
                  style={{ width: chartWidth + 'px', minWidth: chartWidth + 'px' }}
                >
                  {/* Task Bar */}
                  <div
                    className="absolute top-1 bottom-1 rounded flex items-center justify-center text-white text-xs font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer task-bar"
                    style={{
                      left: (startPixel + 4) + 'px',
                      width: Math.max(durationPixel - 8, 60) + 'px',
                      backgroundColor: color,
                      border: `2px solid ${color}`,
                      borderRadius: '6px'
                    }}
                    title={`${task.name}: Day ${startDay} to Day ${endDay} (${duration} days)`}
                  >
                    <span className="truncate px-2 text-center">
                      {duration >= 2 ? task.name : `${task.name.charAt(0)}`}
                    </span>
                  </div>
                  
                  {/* Start/End markers */}
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-green-600 opacity-80 rounded-full"
                    style={{ left: startPixel + 'px' }}
                    title={`Starts: Day ${startDay}`}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-red-600 opacity-80 rounded-full"
                    style={{ left: (startPixel + durationPixel) + 'px' }}
                    title={`Ends: Day ${endDay}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-8 pt-4 border-t">
          <h4 className="text-sm font-semibold text-gray-700 mb-3">Task Legend</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {tasks.map((task, index) => (
              <div key={task._id} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: taskColors[index % taskColors.length] }}
                ></div>
                <span className="text-sm text-gray-700">
                  {task.name} (Day {task.startDate}-{task.endDate})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttChart;