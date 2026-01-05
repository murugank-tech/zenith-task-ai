
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { Task, Status, Priority } from '../types';

interface DashboardProps {
  tasks: Task[];
}

const Dashboard: React.FC<DashboardProps> = ({ tasks }) => {
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === Status.COMPLETED).length;
    const todo = tasks.filter(t => t.status === Status.TODO).length;
    const progress = tasks.filter(t => t.status === Status.IN_PROGRESS).length;

    const priorityCounts = {
      [Priority.LOW]: tasks.filter(t => t.priority === Priority.LOW).length,
      [Priority.MEDIUM]: tasks.filter(t => t.priority === Priority.MEDIUM).length,
      [Priority.HIGH]: tasks.filter(t => t.priority === Priority.HIGH).length,
    };

    return { total, completed, todo, progress, priorityCounts };
  }, [tasks]);

  const statusData = [
    { name: 'To Do', value: stats.todo, color: '#94a3b8' },
    { name: 'In Progress', value: stats.progress, color: '#6366f1' },
    { name: 'Completed', value: stats.completed, color: '#10b981' },
  ].filter(d => d.value > 0);

  const priorityData = [
    { name: 'Low', count: stats.priorityCounts[Priority.LOW] },
    { name: 'Medium', count: stats.priorityCounts[Priority.MEDIUM] },
    { name: 'High', count: stats.priorityCounts[Priority.HIGH] },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center">
        <h3 className="text-lg font-bold text-slate-800 mb-4 self-start">Task Distribution</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-2">
          {statusData.map(d => (
            <div key={d.name} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
              <span className="text-xs text-slate-500">{d.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 md:col-span-2">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Workload by Priority</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priorityData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-indigo-600 p-6 rounded-xl text-white shadow-lg flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold opacity-90">Completion Rate</h3>
          <p className="text-4xl font-bold mt-2">
            {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
          </p>
        </div>
        <div className="mt-4">
          <div className="w-full bg-indigo-400/30 rounded-full h-2">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-1000" 
              style={{ width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%` }}
            ></div>
          </div>
          <p className="text-xs mt-3 opacity-80">{stats.completed} of {stats.total} tasks completed</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center items-center text-center">
        <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Active Tasks</p>
        <p className="text-5xl font-bold text-slate-900 mt-2">{stats.todo + stats.progress}</p>
        <p className="text-xs text-slate-400 mt-2">Currently on your plate</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-center items-center text-center">
        <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">High Priority</p>
        <p className="text-5xl font-bold text-rose-500 mt-2">{stats.priorityCounts[Priority.HIGH]}</p>
        <p className="text-xs text-slate-400 mt-2">Needs immediate attention</p>
      </div>
    </div>
  );
};

export default Dashboard;
