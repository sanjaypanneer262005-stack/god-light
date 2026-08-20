import React, { useState } from 'react';
import { 
  Upload, 
  MessageSquare, 
  FileText, 
  Clock, 
  CheckCircle2, 
  Hourglass, 
  Send, 
  Search, 
  Filter, 
  User, 
  ChevronRight, 
  ChevronDown, 
  Megaphone, 
  Calendar, 
  AlertCircle, 
  Sparkles, 
  ExternalLink,
  Download,
  Flame,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmployeeUser, FileTask } from '../../types';
import { UploadTaskModal } from './UploadTaskModal';
import { ChatModal } from '../chat/ChatModal';
import { BroadcastModal } from '../chat/BroadcastModal';

export const DistributeFiles: React.FC = () => {
  const { employees, fileTasks } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'free' | 'busy'>('all');
  
  // Modals state
  const [selectedUploadEmp, setSelectedUploadEmp] = useState<EmployeeUser | null>(null);
  const [selectedChatEmp, setSelectedChatEmp] = useState<EmployeeUser | null>(null);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);
  
  // Expanded employee for task details
  const [expandedEmployeeId, setExpandedEmployeeId] = useState<string | null>(employees[0]?.id || null);

  // Helper to compute tasks for an employee
  const getEmployeeTasks = (empId: string) => {
    return fileTasks.filter(t => t.assignedToEmployeeId === empId);
  };

  const filteredEmployees = employees.filter(emp => {
    const tasks = getEmployeeTasks(emp.id);
    const activeTasksCount = tasks.filter(t => t.status === 'in_progress' || t.status === 'waiting').length;
    
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.specialisedAt.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = 
      statusFilter === 'all' ||
      (statusFilter === 'free' && activeTasksCount === 0) ||
      (statusFilter === 'busy' && activeTasksCount > 0);

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 relative pb-20">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-xl font-bold text-white font-display">Distribute Files &amp; Manage Workload</h1>
          <p className="text-xs text-slate-400 mt-1">
            Dispatch project files to employees with unique File IDs, coordinate in private chats, and inspect deliverable progress.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Quick Trigger for Group Announcement Broadcast */}
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all shadow-md"
          >
            <Megaphone className="w-4 h-4 text-amber-400" />
            <span>Post Group Broadcast</span>
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Availability Filter Chips */}
        <div className="flex p-1 bg-slate-900 rounded-xl border border-slate-800 w-full sm:w-auto">
          <button
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'all' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Employees ({employees.length})
          </button>
          <button
            onClick={() => setStatusFilter('free')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'free' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            🟢 Available / Free (0 Pending)
          </button>
          <button
            onClick={() => setStatusFilter('busy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              statusFilter === 'busy' ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            🟡 Active Workload
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee by name, skill, ID..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </div>

      {/* Employees Task & Distribution List */}
      <div className="space-y-4">
        {filteredEmployees.length === 0 ? (
          <div className="p-12 text-center bg-slate-900/40 border border-slate-800 rounded-2xl text-slate-400 text-xs">
            No employees found matching filter.
          </div>
        ) : (
          filteredEmployees.map(emp => {
            const empTasks = getEmployeeTasks(emp.id);
            const waitingTasks = empTasks.filter(t => t.status === 'waiting');
            const inProgressTasks = empTasks.filter(t => t.status === 'in_progress');
            const submittedTasks = empTasks.filter(t => t.status === 'submitted');
            const isExpanded = expandedEmployeeId === emp.id;
            const isFree = waitingTasks.length === 0 && inProgressTasks.length === 0;

            return (
              <div
                key={emp.id}
                className={`bg-slate-900/80 border rounded-2xl transition-all overflow-hidden ${
                  isExpanded ? 'border-amber-500/50 shadow-2xl shadow-amber-500/5' : 'border-slate-800/90 hover:border-slate-700'
                }`}
              >
                {/* Employee Row (Clicking card outside the 2 action buttons expands task breakdown!) */}
                <div
                  onClick={() => setExpandedEmployeeId(isExpanded ? null : emp.id)}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/30 transition-colors"
                >
                  
                  {/* Left: Avatar & Info */}
                  <div className="flex items-center space-x-3.5">
                    <div className="relative shrink-0">
                      {emp.avatar ? (
                        <img
                          src={emp.avatar}
                          alt={emp.name}
                          className="w-12 h-12 rounded-xl object-cover border border-amber-500/30"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-amber-400 font-display">
                          {emp.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                      <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                        isFree ? 'bg-emerald-400' : 'bg-amber-400'
                      }`} />
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-bold text-white font-display flex items-center space-x-2">
                          <span>{emp.name}</span>
                          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180 text-amber-400' : ''}`} />
                        </h3>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-amber-400 border border-slate-700">
                          {emp.employeeId}
                        </span>

                        {/* Availability Pill */}
                        {isFree ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                            <span>Free / Available</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center space-x-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                            <span>{inProgressTasks.length + waitingTasks.length} Active Task(s)</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-400 mt-0.5">
                        <span className="text-slate-300 font-medium">{emp.department}</span> • Specialised at: <strong className="text-amber-400/90">{emp.specialisedAt}</strong>
                      </p>

                      {/* Workload Summary Bar */}
                      <div className="flex items-center space-x-4 mt-2 text-[11px] text-slate-400">
                        <span className="flex items-center space-x-1">
                          <Hourglass className="w-3 h-3 text-amber-400" />
                          <span>Waiting: <strong className="text-slate-200">{waitingTasks.length}</strong></span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-blue-400" />
                          <span>In Progress: <strong className="text-slate-200">{inProgressTasks.length}</strong></span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Submitted: <strong className="text-slate-200">{submittedTasks.length}</strong></span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: The 2 Action Buttons (Upload & Chat) as requested */}
                  <div 
                    className="flex items-center space-x-2 shrink-0 self-end md:self-center"
                    onClick={(e) => e.stopPropagation()} // Prevents row toggle when clicking buttons
                  >
                    
                    {/* 1. Upload Icon Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedUploadEmp(emp)}
                      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 transition-all hover:scale-[1.02] cursor-pointer"
                      title="Upload File & Assign Task with File ID"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload &amp; Distribute</span>
                    </button>

                    {/* 2. Chat Icon Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedChatEmp(emp)}
                      className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
                      title="Chat Privately with Employee"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                      <span>Private Chat</span>
                    </button>
                  </div>

                </div>

                {/* Expanded Detailed Task Tabs (Waiting, In Progress, Submitted with Date & Time) */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/70 p-4 sm:p-6 space-y-4 animate-in slide-in-from-top-2">
                    
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-display">
                        Task &amp; Deliverable Pipeline for {emp.name}
                      </h4>
                      <span className="text-[11px] text-slate-500">
                        Total {empTasks.length} file task(s) on record
                      </span>
                    </div>

                    {empTasks.length === 0 ? (
                      <div className="p-6 text-center bg-slate-900/40 rounded-xl border border-slate-800/80 text-xs text-slate-500">
                        No files currently assigned to this employee. Click &ldquo;Upload &amp; Distribute&rdquo; to send a new task.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-3">
                        
                        {empTasks.map(task => (
                          <div
                            key={task.id}
                            className={`p-4 rounded-xl border text-xs transition-all ${
                              task.status === 'submitted'
                                ? 'bg-emerald-500/5 border-emerald-500/30'
                                : task.status === 'in_progress'
                                ? 'bg-blue-500/5 border-blue-500/30'
                                : 'bg-slate-900 border-slate-800'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
                              <div className="flex items-center space-x-2">
                                <span className="font-mono font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                  {task.fileId}
                                </span>
                                <h5 className="font-bold text-slate-100 text-sm">{task.title}</h5>
                              </div>

                              {/* Status Tag */}
                              <div className="flex items-center space-x-2">
                                {task.status === 'submitted' && (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>Submitted &amp; Processed</span>
                                  </span>
                                )}
                                {task.status === 'in_progress' && (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30 flex items-center space-x-1">
                                    <Clock className="w-3 h-3" />
                                    <span>In Progress</span>
                                  </span>
                                )}
                                {task.status === 'waiting' && (
                                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-amber-300 border border-slate-700 flex items-center space-x-1">
                                    <Hourglass className="w-3 h-3" />
                                    <span>In Waiting</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <p className="text-slate-300 mt-2 leading-relaxed">{task.description}</p>

                            {/* Date, Time & Deliverable Meta Grid */}
                            <div className="mt-3 pt-3 border-t border-slate-800/60 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-[11px]">
                              
                              {/* Sent Date & Time */}
                              <div>
                                <span className="text-slate-500 block">Sent Date &amp; Time:</span>
                                <span className="text-slate-200 font-mono">
                                  {new Date(task.assignedAt).toLocaleDateString()} at {new Date(task.assignedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              {/* Target Deadline */}
                              <div>
                                <span className="text-slate-500 block">Deadline:</span>
                                <span className="text-amber-400 font-mono">
                                  {new Date(task.deadline).toLocaleDateString()} by {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              {/* Submitted Date & Time or In Progress State */}
                              <div>
                                <span className="text-slate-500 block">Submission Date &amp; Time:</span>
                                {task.submittedAt ? (
                                  <span className="text-emerald-400 font-mono font-bold">
                                    {new Date(task.submittedAt).toLocaleDateString()} at {new Date(task.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                ) : (
                                  <span className="text-slate-500 italic">Pending completion</span>
                                )}
                              </div>
                            </div>

                            {/* Completed Deliverable Box if Submitted */}
                            {task.submittedFileName && (
                              <div className="mt-3 p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between text-[11px]">
                                <div className="flex items-center space-x-2 truncate">
                                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                                  <div className="truncate">
                                    <span className="font-semibold text-emerald-300 truncate block">
                                      Deliverable: {task.submittedFileName} ({task.submittedFileSize || '3.5 MB'})
                                    </span>
                                    {task.employeeNotes && (
                                      <span className="text-slate-400 italic block truncate">
                                        Notes: &ldquo;{task.employeeNotes}&rdquo;
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <span className="px-2 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold shrink-0">
                                  Ready for Review
                                </span>
                              </div>
                            )}

                          </div>
                        ))}

                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* Floating Group Chat / Broadcast Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowBroadcastModal(true)}
          className="group flex items-center space-x-3 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold shadow-2xl shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border border-amber-400/40"
          title="Open Group Broadcast Announcements"
        >
          <div className="relative">
            <Megaphone className="w-5 h-5 fill-slate-950" />
            <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-slate-950 animate-ping"></span>
          </div>
          <span className="text-xs font-display tracking-wide font-extrabold uppercase">
            Group Broadcast Feed
          </span>
        </button>
      </div>

      {/* Upload Modal */}
      {selectedUploadEmp && (
        <UploadTaskModal
          employee={selectedUploadEmp}
          onClose={() => setSelectedUploadEmp(null)}
        />
      )}

      {/* 1-on-1 Chat Modal */}
      {selectedChatEmp && (
        <ChatModal
          partnerUser={selectedChatEmp}
          onClose={() => setSelectedChatEmp(null)}
        />
      )}

      {/* Organization Broadcast Modal */}
      {showBroadcastModal && (
        <BroadcastModal
          onClose={() => setShowBroadcastModal(false)}
        />
      )}

    </div>
  );
};
