import React, { useState } from 'react';
import { 
  Users, 
  Send, 
  BarChart3, 
  Megaphone, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Hourglass, 
  DollarSign, 
  Shield, 
  UserCheck, 
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ManageAdminsAndEmployees } from './ManageAdminsAndEmployees';
import { DistributeFiles } from './DistributeFiles';
import { BroadcastModal } from '../chat/BroadcastModal';

export const AdminDashboard: React.FC = () => {
  const { admins, employees, fileTasks, salaryRecords } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState<'manage' | 'distribute' | 'analytics' | 'broadcasts'>('manage');
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Compute live analytical figures
  const totalTasks = fileTasks.length;
  const waitingTasks = fileTasks.filter(t => t.status === 'waiting').length;
  const inProgressTasks = fileTasks.filter(t => t.status === 'in_progress').length;
  const submittedTasks = fileTasks.filter(t => t.status === 'submitted').length;

  // Free employees calculation (employees with 0 active or waiting tasks)
  const freeEmployees = employees.filter(emp => {
    const activeForEmp = fileTasks.filter(
      t => t.assignedToEmployeeId === emp.id && (t.status === 'in_progress' || t.status === 'waiting')
    );
    return activeForEmp.length === 0;
  });

  const totalDisbursed = salaryRecords.reduce((acc, curr) => acc + curr.salaryGiven, 0);
  const totalPenaltiesReduced = salaryRecords.reduce((acc, curr) => acc + curr.amountReduced, 0);
  const totalPenaltyCount = salaryRecords.reduce((acc, curr) => acc + curr.noOfPenalties, 0);

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Bar for Admin Dashboard */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4 flex-wrap gap-3">
        
        {/* Navigation Tabs (Top Right Navigation as requested) */}
        <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 overflow-x-auto w-full md:w-auto shadow-xs">
          
          <button
            onClick={() => setActiveAdminTab('manage')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              activeAdminTab === 'manage'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-indigo-600" />
            <span>1. Manage Admins &amp; Employees</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('distribute')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              activeAdminTab === 'distribute'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-4 h-4 text-indigo-600" />
            <span>2. Distribute Files</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('analytics')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              activeAdminTab === 'analytics'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            <span>3. Live Analytics &amp; Workload</span>
          </button>

          <button
            onClick={() => {
              setActiveAdminTab('broadcasts');
              setShowBroadcastModal(true);
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all shrink-0 ${
              activeAdminTab === 'broadcasts'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Megaphone className="w-4 h-4 text-indigo-600" />
            <span>4. Company Broadcasts</span>
          </button>

        </div>

      </div>

      {/* Primary Tab 1: MANAGE ADMINS & EMPLOYEES */}
      {activeAdminTab === 'manage' && (
        <ManageAdminsAndEmployees />
      )}

      {/* Primary Tab 2: DISTRIBUTE FILES */}
      {activeAdminTab === 'distribute' && (
        <DistributeFiles />
      )}

      {/* Primary Tab 3: LIVE ANALYTICS & WORKLOAD */}
      {activeAdminTab === 'analytics' && (
        <div className="space-y-6">
          
          {/* Live KPI Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                <span>Free / Available Staff</span>
                <UserCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold font-mono text-emerald-600">
                {freeEmployees.length} <span className="text-sm font-sans font-normal text-slate-400">/ {employees.length}</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">Ready for immediate file assignment</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                <span>Completed Deliverables</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold font-mono text-slate-900">
                {submittedTasks} <span className="text-sm font-sans font-normal text-slate-400">/ {totalTasks}</span>
              </p>
              <p className="text-[11px] text-emerald-600 mt-1 font-semibold">
                {totalTasks > 0 ? `${Math.round((submittedTasks / totalTasks) * 100)}% completion rate` : '0%'}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                <span>Active In Progress</span>
                <Clock className="w-4 h-4 text-indigo-600" />
              </div>
              <p className="text-3xl font-bold font-mono text-indigo-600">{inProgressTasks}</p>
              <p className="text-[11px] text-slate-500 mt-1">{waitingTasks} in waiting pickup</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between text-slate-500 text-xs mb-2">
                <span>Total Salary Disbursed</span>
                <DollarSign className="w-4 h-4 text-slate-700" />
              </div>
              <p className="text-3xl font-bold font-mono text-slate-900">${totalDisbursed.toLocaleString()}</p>
              <p className="text-[11px] text-rose-600 mt-1 font-medium">
                -${totalPenaltiesReduced.toLocaleString()} ({totalPenaltyCount} penalties deducted)
              </p>
            </div>

          </div>

          {/* Real-time Workload Matrix */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Live Team Capacity &amp; Workload Distribution
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Identifies which team members have capacity so administrators can dispatch upcoming files efficiently.
                </p>
              </div>
              <button
                onClick={() => setActiveAdminTab('distribute')}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-all shadow-xs"
              >
                Go to File Distribution &rarr;
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {employees.map(emp => {
                const empActiveTasks = fileTasks.filter(
                  t => t.assignedToEmployeeId === emp.id && (t.status === 'in_progress' || t.status === 'waiting')
                );
                const isEmpFree = empActiveTasks.length === 0;

                return (
                  <div
                    key={emp.id}
                    className={`p-4 rounded-xl border transition-all ${
                      isEmpFree 
                        ? 'bg-emerald-50/50 border-emerald-200' 
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          {emp.avatar ? (
                            <img
                              src={emp.avatar}
                              alt={emp.name}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200 shadow-xs"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs font-display">
                              {emp.name.split(' ').map(n => n[0]).join('')}
                            </div>
                          )}
                          <span className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                            isEmpFree ? 'bg-emerald-500' : 'bg-amber-500'
                          }`} />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-900">{emp.name}</h4>
                          <span className="text-[11px] text-slate-500 font-mono">{emp.employeeId} • {emp.department}</span>
                        </div>
                      </div>

                      {isEmpFree ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          🟢 Free &amp; Available
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          🟡 {empActiveTasks.length} Active Task(s)
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-200/60 text-[11px] text-slate-600">
                      Specialisation: <strong className="text-indigo-700 font-semibold">{emp.specialisedAt}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* Primary Tab 4: COMPANY BROADCASTS */}
      {activeAdminTab === 'broadcasts' && (
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Organization Broadcasts &amp; Notice Feed</h2>
              <p className="text-xs text-slate-500">Post announcements that all employees can read across their portal.</p>
            </div>
            <button
              onClick={() => setShowBroadcastModal(true)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center space-x-1.5 cursor-pointer"
            >
              <Megaphone className="w-4 h-4" />
              <span>+ Post New Announcement</span>
            </button>
          </div>

          <DistributeFiles />
        </div>
      )}

      {/* Broadcast Modal if opened */}
      {showBroadcastModal && (
        <BroadcastModal onClose={() => setShowBroadcastModal(false)} />
      )}

    </div>
  );
};
