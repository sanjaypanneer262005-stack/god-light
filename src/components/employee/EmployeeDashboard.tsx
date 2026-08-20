import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Clock, 
  CheckCircle2, 
  Hourglass, 
  Send, 
  DollarSign, 
  Bell, 
  MessageSquare, 
  Megaphone, 
  Paperclip, 
  Calendar, 
  AlertCircle, 
  Sparkles, 
  ChevronRight, 
  User, 
  Flame,
  Download,
  CheckCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import { EmployeeUser, FileTask, TaskStatus } from '../../types';
import { ChatModal } from '../chat/ChatModal';
import { BroadcastModal } from '../chat/BroadcastModal';

export const EmployeeDashboard: React.FC = () => {
  const { 
    currentUser, 
    fileTasks, 
    salaryRecords, 
    updateTaskStatus, 
    submitFileTask, 
    admins,
    notifications,
    markNotificationAsRead
  } = useApp();

  const employee = currentUser as EmployeeUser;
  
  // Navigation tabs for employee
  const [activeTab, setActiveTab] = useState<'progress' | 'submit' | 'salary' | 'announcements'>('progress');
  const [progressFilter, setProgressFilter] = useState<'all' | 'waiting' | 'in_progress' | 'submitted'>('all');
  
  // Modals
  const [showAdminChat, setShowAdminChat] = useState(false);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // File Submission Form State
  const [selectedTaskForSubmission, setSelectedTaskForSubmission] = useState<string>('');
  const [completedFileName, setCompletedFileName] = useState('');
  const [completedFileSize, setCompletedFileSize] = useState('');
  const [completedFileUrl, setCompletedFileUrl] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [submissionFeedback, setSubmissionFeedback] = useState<string | null>(null);

  // Filter tasks assigned to this employee
  const myTasks = fileTasks.filter(t => t.assignedToEmployeeId === employee?.id);
  const waitingTasks = myTasks.filter(t => t.status === 'waiting');
  const inProgressTasks = myTasks.filter(t => t.status === 'in_progress');
  const submittedTasks = myTasks.filter(t => t.status === 'submitted');

  // Filter salary statements
  const mySalaries = salaryRecords.filter(s => s.employeeId === employee?.id);

  // Relevant notifications for this employee
  const myNotifications = notifications.filter(n => 
    (n.recipientId === employee?.id || n.recipientId === 'all') && !n.read
  );

  // Filtered progress tasks
  const filteredTasks = myTasks.filter(t => {
    if (progressFilter === 'all') return true;
    return t.status === progressFilter;
  });

  // Handle local deliverable file attachment
  const handleSubmissionFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompletedFileName(file.name);
      setCompletedFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
      setCompletedFileUrl(URL.createObjectURL(file));
    }
  };

  // Handle submit deliverable
  const handleSubmitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForSubmission) {
      setSubmissionFeedback('Please select which assigned File ID you are submitting.');
      return;
    }

    if (!completedFileName) {
      setSubmissionFeedback('Please attach your completed deliverable file.');
      return;
    }

    submitFileTask(selectedTaskForSubmission, {
      submittedFileName: completedFileName,
      submittedFileSize: completedFileSize || '2.5 MB',
      submittedFileUrl: completedFileUrl || '#',
      employeeNotes: completionNotes || 'Work completed according to specifications.',
    });

    // Fire celebration confetti!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    setSubmissionFeedback('success');
    setSelectedTaskForSubmission('');
    setCompletedFileName('');
    setCompletionNotes('');

    setTimeout(() => {
      setSubmissionFeedback(null);
      setActiveTab('progress');
    }, 2000);
  };

  // Start progress on waiting task
  const handleStartTask = (taskId: string) => {
    updateTaskStatus(taskId, 'in_progress');
  };

  const primaryAdmin = admins[0] || { id: 'admin-1', name: 'Administration Team' };

  return (
    <div className="space-y-6 pb-16">
      
      {/* Welcome Banner with Photo (Synced from Admin) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        <div className="flex items-center space-x-4">
          <div className="relative shrink-0">
            {employee.avatar ? (
              <img
                src={employee.avatar}
                alt={employee.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-200 shadow-xs"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-700 font-display">
                {employee.name ? employee.name.split(' ').map(n => n[0]).join('') : 'EM'}
              </div>
            )}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold text-slate-900 font-display">Welcome back, {employee.name}</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {employee.employeeId}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {employee.department} • Specialised at: <strong className="text-indigo-600 font-medium">{employee.specialisedAt}</strong>
            </p>
          </div>
        </div>

        {/* Quick Admin Chat Trigger */}
        <div className="flex items-center space-x-2 self-start md:self-center">
          <button
            onClick={() => setShowAdminChat(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-indigo-600" />
            <span>Chat with Admin</span>
          </button>

          <button
            onClick={() => setShowBroadcastModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-all cursor-pointer shadow-xs"
          >
            <Megaphone className="w-4 h-4 text-indigo-600" />
            <span>Announcements</span>
          </button>
        </div>
      </div>

      {/* Real-time Notifications Banner (Alerting new files sent to mail) */}
      {myNotifications.length > 0 && (
        <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-slate-800 animate-in slide-in-from-top-2">
          <div className="flex items-center justify-between pb-2 border-b border-indigo-200/60 mb-2">
            <div className="flex items-center space-x-2 text-indigo-800 font-bold text-xs uppercase tracking-wider">
              <Bell className="w-4 h-4 text-indigo-600" />
              <span>Inbox &amp; Task Alerts ({myNotifications.length} New)</span>
            </div>
            <span className="text-[10px] text-slate-500">Sent to {employee.email}</span>
          </div>

          <div className="space-y-1.5">
            {myNotifications.map(notif => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-slate-50 border border-indigo-100 cursor-pointer text-xs transition-colors shadow-xs"
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0"></span>
                  <span className="font-semibold text-slate-900">{notif.title}:</span>
                  <span className="text-slate-600 truncate">{notif.message}</span>
                </div>
                <span className="text-[10px] text-indigo-600 hover:underline shrink-0 ml-2 font-medium">
                  Dismiss
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KPI Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Total Assigned</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-slate-900">{myTasks.length}</p>
          <span className="text-[10px] text-slate-500">Across all projects</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>In Waiting</span>
            <Hourglass className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-600">{waitingTasks.length}</p>
          <span className="text-[10px] text-amber-700">Pending acceptance</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>In Progress</span>
            <Clock className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-indigo-600">{inProgressTasks.length}</p>
          <span className="text-[10px] text-indigo-700">Active deadlines</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>Submitted</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-600">{submittedTasks.length}</p>
          <span className="text-[10px] text-emerald-700">Processed work</span>
        </div>

      </div>

      {/* Main Employee Navigation Tabs */}
      <div className="flex p-1 bg-white rounded-xl border border-slate-200 shadow-xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('progress')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'progress'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>1. View My Progress ({myTasks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('submit')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'submit'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Upload className="w-4 h-4" />
          <span>2. Upload &amp; Submit Completed File</span>
        </button>

        <button
          onClick={() => setActiveTab('salary')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
            activeTab === 'salary'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>3. My Salary Statements</span>
        </button>
      </div>

      {/* Tab 1: VIEW MY PROGRESS AREA */}
      {activeTab === 'progress' && (
        <div className="space-y-4">
          
          {/* Sub filters */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex space-x-1.5 p-1 bg-white rounded-lg border border-slate-200 shadow-xs">
              <button
                onClick={() => setProgressFilter('all')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  progressFilter === 'all' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                All Assigned ({myTasks.length})
              </button>
              <button
                onClick={() => setProgressFilter('waiting')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  progressFilter === 'waiting' ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Waiting ({waitingTasks.length})
              </button>
              <button
                onClick={() => setProgressFilter('in_progress')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  progressFilter === 'in_progress' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Under Progress ({inProgressTasks.length})
              </button>
              <button
                onClick={() => setProgressFilter('submitted')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  progressFilter === 'submitted' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                Submitted ({submittedTasks.length})
              </button>
            </div>

            <button
              onClick={() => setActiveTab('submit')}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-xs cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Submit Deliverable</span>
            </button>
          </div>

          {/* Tasks Pipeline List */}
          {filteredTasks.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl text-xs text-slate-500 shadow-xs">
              No files currently under this status filter.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => (
                <div
                  key={task.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    task.status === 'submitted'
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : task.status === 'in_progress'
                      ? 'bg-indigo-50/30 border-indigo-200 shadow-xs'
                      : 'bg-white border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center space-x-2.5">
                      <span className="font-mono font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs">
                        {task.fileId}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base font-display">{task.title}</h3>
                    </div>

                    <div className="flex items-center space-x-2">
                      {task.status === 'waiting' && (
                        <button
                          onClick={() => handleStartTask(task.id)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs flex items-center space-x-1 cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Accept &amp; Start Progress</span>
                        </button>
                      )}

                      {task.status === 'in_progress' && (
                        <button
                          onClick={() => {
                            setSelectedTaskForSubmission(task.id);
                            setActiveTab('submit');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs flex items-center space-x-1 cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Submit Work Deliverable</span>
                        </button>
                      )}

                      {task.status === 'submitted' && (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Submitted &amp; Completed</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">{task.description}</p>

                  {/* Attachment from Admin */}
                  {task.originalFileName && (
                    <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2 truncate">
                        <Paperclip className="w-4 h-4 text-indigo-600 shrink-0" />
                        <span className="text-slate-700 font-semibold truncate">
                          Source Specs: {task.originalFileName} ({task.originalFileSize || '2.5 MB'})
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">Provided by Admin</span>
                    </div>
                  )}

                  {/* Dates & Deadlines Matrix */}
                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Assigned Date &amp; Time:</span>
                      <span className="text-slate-800 font-mono">
                        {new Date(task.assignedAt).toLocaleDateString()} at {new Date(task.assignedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[11px]">Submission Deadline:</span>
                      <span className="text-amber-700 font-mono font-bold">
                        {new Date(task.deadline).toLocaleDateString()} by {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-500 block text-[11px]">Submission Status:</span>
                      {task.submittedAt ? (
                        <span className="text-emerald-700 font-mono font-bold">
                          Submitted on {new Date(task.submittedAt).toLocaleDateString()} at {new Date(task.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      ) : (
                        <span className="text-indigo-600 font-mono font-medium">Active in progress</span>
                      )}
                    </div>
                  </div>

                  {/* Submitted Details Box if submitted */}
                  {task.submittedFileName && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                      <div className="truncate">
                        <span className="text-emerald-900 font-semibold block">
                          Submitted File: {task.submittedFileName} ({task.submittedFileSize || '3.5 MB'})
                        </span>
                        {task.employeeNotes && (
                          <span className="text-slate-600 italic text-[11px] block mt-0.5">
                            Notes: &ldquo;{task.employeeNotes}&rdquo;
                          </span>
                        )}
                      </div>
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px] shrink-0 border border-emerald-200">
                        Recorded on Admin Dashboard
                      </span>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* Tab 2: UPLOAD FILE AREA (Submit Completed Work) */}
      {activeTab === 'submit' && (
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 p-6 sm:p-8 rounded-2xl shadow-sm space-y-6">
          
          <div className="text-center pb-4 border-b border-slate-100">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 font-display">Submit Completed Deliverable</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
              Attach your finalized work file and submit. This will immediately mark the task as submitted in both your dashboard and the admin side, freeing up your workload.
            </p>
          </div>

          {submissionFeedback === 'success' ? (
            <div className="p-8 text-center bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 animate-in zoom-in-95">
              <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md font-bold">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Work Deliverable Successfully Submitted!</h3>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Your file has been logged and marked as submitted. Admin has been notified that you are now free and available.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitDeliverable} className="space-y-4 text-xs">
              
              {submissionFeedback && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{submissionFeedback}</span>
                </div>
              )}

              {/* Task Selection with File ID */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Select Assigned File ID &amp; Task <span className="text-indigo-600">*</span>
                </label>
                <select
                  value={selectedTaskForSubmission}
                  onChange={(e) => setSelectedTaskForSubmission(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                >
                  <option value="">-- Choose Assigned File to Submit --</option>
                  {myTasks
                    .filter(t => t.status !== 'submitted')
                    .map(t => (
                      <option key={t.id} value={t.id}>
                        [{t.fileId}] {t.title} ({t.status === 'in_progress' ? 'In Progress' : 'Waiting'})
                      </option>
                    ))}
                </select>
                {myTasks.filter(t => t.status !== 'submitted').length === 0 && (
                  <p className="text-[11px] text-emerald-600 mt-1 font-medium">
                    🎉 You currently have no pending tasks! You are completely free and available.
                  </p>
                )}
              </div>

              {/* Upload Completed File from System */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Attach Completed File Deliverable <span className="text-indigo-600">*</span>
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-5 bg-slate-50 text-center transition-colors">
                  {completedFileName ? (
                    <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
                      <div className="flex items-center space-x-2.5 text-left truncate">
                        <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div className="truncate">
                          <p className="text-xs font-semibold text-slate-900 truncate">{completedFileName}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{completedFileSize}</p>
                        </div>
                      </div>
                      <label className="cursor-pointer text-[11px] text-indigo-600 hover:underline px-2 font-medium">
                        Replace File
                        <input type="file" onChange={handleSubmissionFileChange} className="hidden" />
                      </label>
                    </div>
                  ) : (
                    <label className="cursor-pointer block py-3">
                      <Upload className="w-7 h-7 text-indigo-600 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-800">
                        Click to select completed file from your system
                      </p>
                      <p className="text-[10px] text-slate-500 mt-1">
                        ZIP archives, documents, source bundles up to 50MB
                      </p>
                      <input type="file" onChange={handleSubmissionFileChange} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              {/* Completion Notes */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1.5">
                  Completion Notes / Summary of Deliverables
                </label>
                <textarea
                  rows={3}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  placeholder="Summarize changes, links to live staging, test coverage, or specific notes for Admin review..."
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all hover:scale-[1.005] cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Deliverable &amp; Mark Completed</span>
                </button>
              </div>
            </form>
          )}

        </div>
      )}

      {/* Tab 3: MY SALARY STATEMENTS */}
      {activeTab === 'salary' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">My Monthly Salary Breakdown</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Transparent records of base earnings, penalty deductions, and disbursed net compensation.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs font-bold">
              Base: ${(employee.baseSalary || 6000).toLocaleString()} / month
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] font-sans">
                    <th className="py-3.5 px-4">Cycle Month</th>
                    <th className="py-3.5 px-4 text-right text-slate-900">1. Total Salary</th>
                    <th className="py-3.5 px-4 text-center text-amber-600">2. Penalties</th>
                    <th className="py-3.5 px-4 text-right text-rose-600">3. Amount Reduced</th>
                    <th className="py-3.5 px-4 text-right text-emerald-600 font-bold">4. Salary Given</th>
                    <th className="py-3.5 px-4 text-center font-sans">Disbursal Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mySalaries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-xs text-slate-500 font-sans">
                        No monthly salary sheets recorded yet.
                      </td>
                    </tr>
                  ) : (
                    mySalaries.map(rec => (
                      <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 px-4 font-sans text-slate-900 font-medium">
                          {rec.month}
                          {rec.notes && (
                            <span className="block text-[10px] text-slate-500 italic mt-0.5">
                              {rec.notes}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-900 font-bold">
                          ${rec.totalSalary.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded font-bold ${
                            rec.noOfPenalties > 0 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {rec.noOfPenalties}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right text-rose-600 font-medium">
                          {rec.amountReduced > 0 ? `-$${rec.amountReduced.toLocaleString()}` : '$0'}
                        </td>
                        <td className="py-3.5 px-4 text-right text-emerald-600 font-bold text-sm bg-emerald-50/40">
                          ${rec.salaryGiven.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center font-sans">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            rec.status === 'paid'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Admin 1-on-1 Chat Modal */}
      {showAdminChat && (
        <ChatModal
          partnerUser={primaryAdmin as any}
          onClose={() => setShowAdminChat(false)}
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
