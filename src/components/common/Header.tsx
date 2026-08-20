import React, { useState } from 'react';
import { 
  Shield, 
  User, 
  Bell, 
  LogOut, 
  CheckCheck, 
  Sparkles, 
  Layers, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Header: React.FC = () => {
  const { 
    currentUser, 
    currentRole, 
    logout, 
    admins, 
    employees, 
    switchUser, 
    notifications, 
    unreadNotificationCount, 
    markAllNotificationsAsRead,
    markNotificationAsRead,
    resetToDemoData
  } = useApp();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Filter relevant notifications
  const userNotifications = notifications.filter(n => {
    if (!currentUser) return false;
    const matchesUser = n.recipientId === currentUser.id || n.recipientId === 'all';
    const matchesRole = !n.recipientRole || n.recipientRole === currentRole;
    return matchesUser && matchesRole;
  }).slice(0, 10);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: GOD LIGHT Logo */}
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 shadow-md shadow-indigo-500/20 text-white">
            <Sparkles className="w-5 h-5 fill-white stroke-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-bold tracking-tight text-slate-900 font-display">
                GOD <span className="text-indigo-600">LIGHT</span>
              </span>
              <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                Enterprise
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Work & Performance Management System
            </p>
          </div>
        </div>

        {/* Right Navigations & Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {/* Quick Demo Role Switcher Badge */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-xs text-slate-700 transition-colors shadow-xs"
              title="Switch demo user or view profile"
            >
              {currentRole === 'admin' ? (
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
              ) : (
                <User className="w-3.5 h-3.5 text-blue-600" />
              )}
              <span className="font-semibold text-slate-800 truncate max-w-[120px] sm:max-w-[160px]">
                {currentUser?.name || 'User'}
              </span>
              <span className={`px-1.5 py-0.2 text-[10px] font-semibold rounded uppercase ${
                currentRole === 'admin' 
                  ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                  : 'bg-blue-100 text-blue-700 border border-blue-200'
              }`}>
                {currentRole}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {/* Quick Switch Dropdown */}
            {showUserMenu && (
              <div 
                className="absolute right-0 mt-2 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                onMouseLeave={() => setShowUserMenu(false)}
              >
                <div className="px-3 py-2 border-b border-slate-100 mb-1">
                  <p className="text-xs text-slate-500">Signed in as</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{currentUser?.name}</p>
                  <p className="text-xs text-indigo-600 font-mono mt-0.5">
                    {currentRole === 'admin' ? (currentUser as any)?.adminId : (currentUser as any)?.employeeId} • {currentUser?.email}
                  </p>
                </div>

                <div className="py-1">
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Switch Test Account
                  </p>
                  
                  {/* Admins list */}
                  <div className="space-y-0.5 mb-2">
                    {admins.map(admin => (
                      <button
                        key={admin.id}
                        onClick={() => {
                          switchUser('admin', admin.id);
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg transition-colors ${
                          currentUser?.id === admin.id 
                            ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200/60' 
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <Shield className="w-3 h-3 text-indigo-600 shrink-0" />
                          <span className="truncate">{admin.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{admin.adminId}</span>
                      </button>
                    ))}
                  </div>

                  {/* Employees list */}
                  <div className="space-y-0.5">
                    {employees.slice(0, 4).map(emp => (
                      <button
                        key={emp.id}
                        onClick={() => {
                          switchUser('employee', emp.id);
                          setShowUserMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 text-xs rounded-lg transition-colors ${
                          currentUser?.id === emp.id 
                            ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-200/60' 
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center space-x-2 truncate">
                          <User className="w-3 h-3 text-blue-600 shrink-0" />
                          <span className="truncate">{emp.name}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 shrink-0">{emp.employeeId}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 mt-1 space-y-1">
                  <button
                    onClick={() => {
                      resetToDemoData();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Reset to Default Seed Data</span>
                  </button>

                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex items-center space-x-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Notifications Center */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors shadow-xs"
              aria-label="View notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white shadow-xs">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Notification Popover */}
            {showNotifications && (
              <div 
                className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white border border-slate-200 shadow-xl p-3 z-50 animate-in fade-in zoom-in-95 duration-100"
                onMouseLeave={() => setShowNotifications(false)}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800 font-display">
                      Notifications
                    </span>
                    {unreadNotificationCount > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700">
                        {unreadNotificationCount} new
                      </span>
                    )}
                  </div>
                  {unreadNotificationCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-[11px] text-indigo-600 hover:underline flex items-center space-x-1"
                    >
                      <CheckCheck className="w-3 h-3" />
                      <span>Mark all read</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto space-y-1.5 divide-y divide-slate-100">
                  {userNotifications.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-400">
                      No notifications yet.
                    </div>
                  ) : (
                    userNotifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationAsRead(notif.id)}
                        className={`pt-2 pb-1.5 px-2 rounded-lg cursor-pointer transition-colors ${
                          notif.read ? 'bg-transparent text-slate-500 hover:bg-slate-50' : 'bg-indigo-50/60 text-slate-800 border-l-2 border-indigo-600'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <p className="text-xs font-semibold text-slate-900">{notif.title}</p>
                          <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sign Out Button */}
          <button
            onClick={logout}
            className="p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-500 hover:text-rose-600 transition-colors shadow-xs"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>
    </header>
  );
};
