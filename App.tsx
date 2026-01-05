
import React, { useState, useEffect, useMemo } from 'react';
import { Task, Status, Priority } from './types';
import Sidebar from './components/Sidebar';
import TaskList from './components/TaskList';
import Dashboard from './components/Dashboard';
import TaskForm from './components/TaskForm';
import { geminiService } from './services/geminiService';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zenith-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState<'list' | 'dashboard'>('list');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [aiTip, setAiTip] = useState<string>('Loading productivity tip...');

  useEffect(() => {
    localStorage.setItem('zenith-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const fetchTip = async () => {
      if (tasks.length > 0) {
        const tip = await geminiService.getProductivityTips(tasks);
        setAiTip(tip);
      } else {
        setAiTip("Start by adding your first task to get AI-powered insights!");
      }
    };
    fetchTip();
  }, [tasks.length]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'subTasks'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      subTasks: []
    };
    setTasks(prev => [newTask, ...prev]);
    setIsFormOpen(false);
  };

  const updateTask = (updatedTask: Task) => {
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    setEditingTask(undefined);
    setIsFormOpen(false);
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === Status.COMPLETED ? Status.TODO : Status.COMPLETED;
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar view={view} setView={setView} />
      
      <main className="flex-1 flex flex-col p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              {view === 'list' ? 'My Tasks' : 'Productivity Dashboard'}
            </h1>
            <p className="text-slate-500 mt-1">Manage your work efficiently with AI insights.</p>
          </div>
          
          <button 
            onClick={() => { setEditingTask(undefined); setIsFormOpen(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-all flex items-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            New Task
          </button>
        </header>

        <div className="bg-white border border-indigo-100 rounded-xl p-4 mb-8 shadow-sm flex items-start gap-4">
          <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-indigo-900 uppercase tracking-wider">Zenith AI Insight</h3>
            <p className="text-slate-700 italic">"{aiTip}"</p>
          </div>
        </div>

        {view === 'list' ? (
          <TaskList 
            tasks={tasks} 
            onDelete={deleteTask} 
            onToggle={toggleTaskStatus} 
            onEdit={(task) => { setEditingTask(task); setIsFormOpen(true); }}
            onUpdate={updateTask}
          />
        ) : (
          <Dashboard tasks={tasks} />
        )}

        {isFormOpen && (
          <TaskForm 
            onClose={() => setIsFormOpen(false)} 
            onSubmit={editingTask ? updateTask : addTask}
            initialData={editingTask}
          />
        )}
      </main>
    </div>
  );
};

export default App;
