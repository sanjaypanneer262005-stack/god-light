import React, { useState } from 'react';
import { 
  Upload, 
  FileText, 
  Calendar, 
  AlertTriangle, 
  Send, 
  Mail, 
  Check, 
  Paperclip,
  Clock,
  Sparkles
} from 'lucide-react';
import { EmployeeUser } from '../../types';
import { useApp } from '../../context/AppContext';

interface UploadTaskModalProps {
  employee: EmployeeUser;
  onClose: () => void;
}

export const UploadTaskModal: React.FC<UploadTaskModalProps> = ({ employee, onClose }) => {
  const { distributeFileTask } = useApp();

  // Generate unique random File ID default e.g. "GL-TASK-8491"
  const defaultFileId = `GL-${employee.department.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const [fileId, setFileId] = useState(defaultFileId);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [deadlineDate, setDeadlineDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  });
  const [deadlineTime, setDeadlineTime] = useState('18:00');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [selectedFileSize, setSelectedFileSize] = useState('');
  const [selectedFileUrl, setSelectedFileUrl] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSystemFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFileName(file.name);
      setSelectedFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
      setSelectedFileUrl(URL.createObjectURL(file));
      if (!taskTitle) {
        setTaskTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
      }
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileId.trim() || !taskTitle.trim()) return;

    const fullDeadline = `${deadlineDate}T${deadlineTime}:00Z`;

    distributeFileTask({
      fileId: fileId.trim(),
      title: taskTitle.trim(),
      description: taskDescription.trim() || `Deliverable package assigned for ${employee.name}.`,
      assignedToEmployeeId: employee.id,
      deadline: fullDeadline,
      priority,
      originalFileName: selectedFileName || `${fileId.trim()}_source_specs.pdf`,
      originalFileSize: selectedFileSize || '2.8 MB',
      originalFileUrl: selectedFileUrl || '#',
    });

    setIsSent(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">Distribute File &amp; Assign Task</h3>
              <p className="text-xs text-slate-500">
                To: <span className="text-slate-800 font-semibold">{employee.name}</span> ({employee.employeeId})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer">
            ✕
          </button>
        </div>

        {isSent ? (
          <div className="py-12 text-center space-y-3 animate-in zoom-in-95">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
              <Check className="w-7 h-7" />
            </div>
            <h4 className="text-base font-bold text-slate-900">File Successfully Distributed!</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              File <span className="font-mono text-indigo-600 font-bold">{fileId}</span> has been assigned and dispatched to <span className="text-slate-800 font-medium">{employee.email}</span>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleUploadSubmit} className="mt-4 space-y-4 text-xs">
            
            {/* File ID & Title in Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  File ID <span className="text-indigo-600">*</span>
                </label>
                <input
                  type="text"
                  value={fileId}
                  onChange={(e) => setFileId(e.target.value)}
                  placeholder="e.g. GL-DOC-9021"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-indigo-600 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 uppercase shadow-xs"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-slate-700 font-semibold mb-1">
                  Task / Project Title <span className="text-indigo-600">*</span>
                </label>
                <input
                  type="text"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Q3 Security Penetration Audit"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>
            </div>

            {/* Task Description */}
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Task Instructions &amp; Deliverable Scope</label>
              <textarea
                rows={2}
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                placeholder="Detail the expected deliverables, acceptance standards, and format."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
              />
            </div>

            {/* File Attachment Dropzone */}
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Attach File from System
              </label>
              <div className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-4 bg-slate-50 text-center transition-colors">
                {selectedFileName ? (
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                    <div className="flex items-center space-x-2 text-left truncate">
                      <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-semibold text-slate-900 truncate">{selectedFileName}</p>
                        <p className="text-[10px] text-slate-500 font-mono">{selectedFileSize}</p>
                      </div>
                    </div>
                    <label className="cursor-pointer text-[11px] text-indigo-600 hover:underline px-2 font-medium">
                      Replace
                      <input type="file" onChange={handleSystemFileChange} className="hidden" />
                    </label>
                  </div>
                ) : (
                  <label className="cursor-pointer block">
                    <Paperclip className="w-6 h-6 text-indigo-600 mx-auto mb-1" />
                    <p className="text-xs font-semibold text-slate-800">
                      Click to browse or drag &amp; drop file from your system
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Supports ZIP, PDF, DOCX, XLSX, PSD, Figma files up to 50MB
                    </p>
                    <input type="file" onChange={handleSystemFileChange} className="hidden" />
                  </label>
                )}
              </div>
            </div>

            {/* Deadline & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Target Deadline</label>
                <div className="flex space-x-1.5">
                  <input
                    type="date"
                    value={deadlineDate}
                    onChange={(e) => setDeadlineDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                    required
                  />
                  <input
                    type="time"
                    value={deadlineTime}
                    onChange={(e) => setDeadlineTime(e.target.value)}
                    className="w-24 px-2 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Priority Urgency</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                >
                  <option value="low">Low Priority (Flexible)</option>
                  <option value="medium">Medium Priority (Standard)</option>
                  <option value="high">High Priority</option>
                  <option value="urgent">Urgent Priority (ASAP)</option>
                </select>
              </div>
            </div>

            {/* Email Dispatch Notice */}
            <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl flex items-center space-x-2 text-slate-700">
              <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="text-[11px]">
                Upon upload, notification and attached file link will be sent to <strong className="text-indigo-700">{employee.email}</strong>.
              </span>
            </div>

            {/* Actions */}
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold shadow-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Upload &amp; Distribute File</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
