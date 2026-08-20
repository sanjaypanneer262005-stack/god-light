import React, { useState } from 'react';
import { 
  Megaphone, 
  Sparkles, 
  Send, 
  Pin, 
  AlertCircle, 
  Info, 
  Flame, 
  Clock, 
  Check,
  Lock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BroadcastModalProps {
  onClose: () => void;
}

export const BroadcastModal: React.FC<BroadcastModalProps> = ({ onClose }) => {
  const { currentRole, announcements, createAnnouncement } = useApp();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'general' | 'important' | 'urgent'>('important');
  const [pinned, setPinned] = useState(false);
  const [isComposing, setIsComposing] = useState(false);

  const isAdmin = currentRole === 'admin';

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    createAnnouncement({
      title: title.trim(),
      content: content.trim(),
      priority,
      pinned,
    });

    setTitle('');
    setContent('');
    setIsComposing(false);
  };

  return (
    <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full max-h-[88vh] shadow-xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900 font-display">
                  GOD LIGHT Organization Broadcast
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Live Feed
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {isAdmin ? 'Admins can broadcast company-wide updates (Employees have read-only access)' : 'Official company announcements & general notices'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsComposing(!isComposing)}
                className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-all cursor-pointer shadow-xs"
              >
                {isComposing ? 'View Feed' : '+ Post New Announcement'}
              </button>
            )}
            <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer">
              ✕
            </button>
          </div>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/40">
          
          {/* Admin Composer Form */}
          {isAdmin && isComposing && (
            <form onSubmit={handlePostAnnouncement} className="p-4 bg-white rounded-xl border border-indigo-200 shadow-xs space-y-3 mb-4 animate-in slide-in-from-top-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">
                  Compose Organization Announcement
                </h4>
                <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={pinned}
                    onChange={(e) => setPinned(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Pin to top</span>
                </label>
              </div>

              <div>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Announcement headline..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div>
                <textarea
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write clear company announcement or directive..."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500">Urgency:</span>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="px-2 py-1 bg-white border border-slate-200 rounded-md text-slate-700 text-xs focus:outline-none shadow-xs"
                  >
                    <option value="general">General Notice</option>
                    <option value="important">Important Milestone</option>
                    <option value="urgent">Urgent Priority</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Broadcast to All Employees</span>
                </button>
              </div>
            </form>
          )}

          {/* Announcement Cards Feed */}
          {announcements.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs bg-white rounded-xl border border-slate-200 p-8 shadow-xs">
              No broadcasts published yet.
            </div>
          ) : (
            announcements.map(ann => (
              <div
                key={ann.id}
                className={`p-4 rounded-xl border transition-all ${
                  ann.pinned 
                    ? 'bg-amber-50/70 border-amber-200' 
                    : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center space-x-2 flex-wrap gap-1">
                    {ann.priority === 'urgent' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200 flex items-center space-x-1">
                        <Flame className="w-3 h-3 text-rose-600" />
                        <span>Urgent</span>
                      </span>
                    )}
                    {ann.priority === 'important' && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Important
                      </span>
                    )}
                    {ann.pinned && (
                      <span className="text-[10px] text-amber-700 flex items-center space-x-1 font-semibold">
                        <Pin className="w-3 h-3 rotate-45 text-amber-600" />
                        <span>Pinned</span>
                      </span>
                    )}
                    <h4 className="text-sm font-bold text-slate-900">{ann.title}</h4>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {new Date(ann.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </span>
                </div>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-wrap">
                  {ann.content}
                </p>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                  <span>Author: <strong className="text-slate-800 font-medium">{ann.authorName}</strong></span>
                  <span className="text-slate-400 font-mono">
                    {new Date(ann.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))
          )}

        </div>

        {/* Footer info for employee view */}
        {!isAdmin && (
          <div className="px-6 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center space-x-1.5 text-slate-600">
              <Lock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Read-only notice board for employees.</span>
            </span>
            <span className="text-[10px] text-slate-400">Admins post official broadcasts</span>
          </div>
        )}

      </div>
    </div>
  );
};
