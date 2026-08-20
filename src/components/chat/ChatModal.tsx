import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  User, 
  Shield, 
  Paperclip, 
  MessageSquare, 
  Clock, 
  CheckCheck,
  Smile
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { EmployeeUser, AdminUser } from '../../types';

interface ChatModalProps {
  partnerUser: EmployeeUser | AdminUser;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ partnerUser, onClose }) => {
  const { currentUser, currentRole, chats, sendChatMessage } = useApp();
  const [inputText, setInputText] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Filter messages between currentUser and partnerUser
  const conversation = chats.filter(msg => {
    if (!currentUser) return false;
    const isDirectMatch = 
      (msg.senderId === currentUser.id && msg.receiverId === partnerUser.id) ||
      (msg.senderId === partnerUser.id && msg.receiverId === currentUser.id);
    return isDirectMatch;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation.length]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachmentName) return;

    sendChatMessage(partnerUser.id, inputText.trim(), attachmentName || undefined);
    setInputText('');
    setAttachmentName('');
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
    }
  };

  return (
    <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full h-[560px] max-h-[90vh] shadow-xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="relative">
              {partnerUser.avatar ? (
                <img
                  src={partnerUser.avatar}
                  alt={partnerUser.name}
                  className="w-10 h-10 rounded-xl object-cover border border-indigo-200"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-700 font-display">
                  {partnerUser.name.split(' ').map(n => n[0]).join('')}
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-900 font-display">{partnerUser.name}</h3>
                <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {'employeeId' in partnerUser ? partnerUser.employeeId : (partnerUser as any).adminId}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                {'specialisedAt' in partnerUser ? partnerUser.specialisedAt : (partnerUser as any).role}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer shadow-xs"
          >
            ✕
          </button>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {conversation.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <MessageSquare className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-xs font-semibold text-slate-700">No previous direct messages</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Send a message to coordinate tasks and share project updates privately.
              </p>
            </div>
          ) : (
            conversation.map(msg => {
              const isMine = msg.senderId === currentUser?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-1.5 mb-1 px-1">
                    <span className="text-[10px] text-slate-500 font-medium">
                      {isMine ? 'You' : msg.senderName}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div
                    className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                      isMine
                        ? 'bg-indigo-600 text-white font-medium rounded-tr-none shadow-xs'
                        : 'bg-white text-slate-900 rounded-tl-none border border-slate-200 shadow-xs'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.attachmentName && (
                      <div className={`mt-2 pt-1.5 border-t flex items-center space-x-1.5 text-[10px] font-mono ${
                        isMine ? 'border-indigo-500 text-indigo-100 font-medium' : 'border-slate-100 text-indigo-600'
                      }`}>
                        <Paperclip className="w-3 h-3 shrink-0" />
                        <span className="truncate">{msg.attachmentName}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Attachment Pill if selected */}
        {attachmentName && (
          <div className="px-4 py-1.5 bg-indigo-50 border-t border-indigo-100 flex items-center justify-between text-xs text-indigo-700 font-mono">
            <div className="flex items-center space-x-1.5 truncate">
              <Paperclip className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="truncate">Attaching: {attachmentName}</span>
            </div>
            <button
              type="button"
              onClick={() => setAttachmentName('')}
              className="text-slate-400 hover:text-slate-700 text-xs ml-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white flex items-center space-x-2 shrink-0">
          <label className="cursor-pointer p-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-indigo-600 transition-colors shadow-xs" title="Attach file">
            <Paperclip className="w-4 h-4" />
            <input type="file" onChange={handleFileAttach} className="hidden" />
          </label>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${partnerUser.name}...`}
            className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
          />

          <button
            type="submit"
            disabled={!inputText.trim() && !attachmentName}
            className="p-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-xs disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
