
import React, { useState, useMemo } from 'react';
import { Task, Status, Priority, SubTask } from '../types';
import { geminiService } from '../services/geminiService';

interface TaskListProps {
  tasks: Task[];
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onUpdate: (task: Task) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onDelete, onToggle, onEdit, onUpdate }) => {
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [isExpanding, setIsExpanding] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState<string | null>(null);

  const filteredTasks = tasks.filter(t => filter === 'all' || t.status === filter);

  const handleDecompose = async (task: Task) => {
    setLoadingAI(task.id);
    try {
      const subtasks = await geminiService.decomposeTask(task.title, task.description);
      const newSubTasks: SubTask[] = subtasks.map(title => ({
        id: crypto.randomUUID(),
        title,
        completed: false
      }));
      onUpdate({ ...task, subTasks: [...(task.subTasks || []), ...newSubTasks] });
      setIsExpanding(task.id);
    } finally {
      setLoadingAI(null);
    }
  };

  const toggleSubtask = (task: Task, subTaskId: string) => {
    const updatedSubtasks = task.subTasks.map(st => 
      st.id === subTaskId ? { ...st, completed: !st.completed } : st
    );
    onUpdate({ ...task, subTasks: updatedSubtasks });
  };

  const priorityStyles = {
    [Priority.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    [Priority.MEDIUM]: 'bg-amber-100 text-amber-700 border-amber-200',
    [Priority.HIGH]: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2 p-1 bg-slate-100 rounded-lg self-start inline-flex mb-4">
        {(['all', Status.TODO, Status.IN_PROGRESS, Status.COMPLETED] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              filter === s ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1).replace('-', ' ')}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-lg">No tasks found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTasks.map(task => (
            <div 
              key={task.id} 
              className={`bg-white rounded-xl border border-slate-200 overflow-hidden transition-all shadow-sm hover:shadow-md ${
                task.status === Status.COMPLETED ? 'opacity-75' : ''
              }`}
            >
              <div className="p-5 flex items-start gap-4">
                <button 
                  onClick={() => onToggle(task.id)}
                  className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    task.status === Status.COMPLETED 
                      ? 'bg-indigo-600 border-indigo-600' 
                      : 'border-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {task.status === Status.COMPLETED && (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${priorityStyles[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className="text-xs text-slate-400">• {task.category}</span>
                  </div>
                  <h3 className={`text-lg font-semibold text-slate-900 ${task.status === Status.COMPLETED ? 'line-through text-slate-400' : ''}`}>
                    {task.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-2 mt-1">{task.description}</p>
                  
                  <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {new Date(task.dueDate).toLocaleDateString()}
                    </div>
                    {task.subTasks?.length > 0 && (
                      <div className="flex items-center gap-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                        </svg>
                        {task.subTasks.filter(st => st.completed).length}/{task.subTasks.length} subtasks
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button 
                    onClick={() => handleDecompose(task)}
                    disabled={loadingAI === task.id}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold"
                  >
                    {loadingAI === task.id ? (
                      <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a4 4 0 01-2.586.343l-1.1-.22a2 2 0 01-1.403-1.403l-.22-1.1a4 4 0 01.343-2.586l.337-.673a6 6 0 00.517-3.86l-.477-2.387a2 2 0 00-.547-1.022L11 2.5l-4.5 4.5M21 21l-4.5-4.5" />
                      </svg>
                    )}
                    DECOMPOSE
                  </button>
                  <div className="flex items-center gap-1 self-end">
                    <button onClick={() => onEdit(task)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button onClick={() => onDelete(task.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {task.subTasks?.length > 0 && (
                <div className="px-5 pb-5 border-t border-slate-50 bg-slate-50/50">
                  <div className="mt-4 space-y-2">
                    {task.subTasks.map(st => (
                      <div key={st.id} className="flex items-center gap-3">
                        <input 
                          type="checkbox" 
                          checked={st.completed} 
                          onChange={() => toggleSubtask(task, st.id)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                        />
                        <span className={`text-sm ${st.completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
