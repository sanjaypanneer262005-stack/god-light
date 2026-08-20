import React, { useState } from 'react';
import { 
  Shield, 
  User, 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { login, requestPasswordOtp, verifyOtpAndResetPassword, activeOtpAlert, dismissOtpAlert } = useApp();

  const [activeTab, setActiveTab] = useState<UserRole>('admin');
  const [identifier, setIdentifier] = useState('ADMIN001');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [copiedOtp, setCopiedOtp] = useState(false);

  // Forgot password modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<'request' | 'verify'>('request');
  const [forgotStatusMsg, setForgotStatusMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const handleTabSwitch = (role: UserRole) => {
    setActiveTab(role);
    setErrorMessage('');
    setSuccessMessage('');
    if (role === 'admin') {
      setIdentifier('ADMIN001');
      setPassword('admin123');
    } else {
      setIdentifier('EMP101');
      setPassword('emp101password');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!identifier.trim()) {
      setErrorMessage(activeTab === 'admin' ? 'Please enter your Admin ID or Email.' : 'Please enter your Employee ID or Email.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    const result = login(identifier, password, activeTab);
    if (!result.success) {
      setErrorMessage(result.message);
    } else {
      setSuccessMessage(result.message);
    }
  };

  // Quick Demo Preset click handler
  const handleQuickFill = (role: UserRole, id: string, pass: string) => {
    setActiveTab(role);
    setIdentifier(id);
    setPassword(pass);
    setErrorMessage('');
  };

  // Forgot Password flows
  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatusMsg(null);
    if (!forgotEmail.trim()) {
      setForgotStatusMsg({ type: 'error', text: 'Please enter your registered email address.' });
      return;
    }

    const res = requestPasswordOtp(forgotEmail);
    if (res.success) {
      setForgotStep('verify');
      setForgotStatusMsg({ type: 'success', text: res.message });
      if (res.otp) {
        setForgotOtp(res.otp); // Pre-fill for ultra smooth testing
      }
    } else {
      setForgotStatusMsg({ type: 'error', text: res.message });
    }
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStatusMsg(null);

    if (!forgotOtp.trim()) {
      setForgotStatusMsg({ type: 'error', text: 'Please enter the 6-digit verification code.' });
      return;
    }

    if (newPassword.length < 4) {
      setForgotStatusMsg({ type: 'error', text: 'Password must be at least 4 characters long.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotStatusMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    const res = verifyOtpAndResetPassword(forgotEmail, forgotOtp, newPassword);
    if (res.success) {
      setForgotStatusMsg({ type: 'success', text: res.message });
      setTimeout(() => {
        setShowForgotModal(false);
        setPassword(newPassword);
        setForgotStep('request');
        setForgotStatusMsg(null);
      }, 1800);
    } else {
      setForgotStatusMsg({ type: 'error', text: res.message });
    }
  };

  const handleCopyOtp = (otpText: string) => {
    navigator.clipboard.writeText(otpText);
    setCopiedOtp(true);
    setTimeout(() => setCopiedOtp(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background ambient lighting effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Active OTP Simulation Banner (Top Toast) */}
      {activeOtpAlert && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-in slide-in-from-top-4">
          <div className="bg-white border-2 border-indigo-500/40 rounded-xl p-3.5 shadow-xl text-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-indigo-900">Simulated Email Inbox</p>
                <p className="text-xs text-slate-500">
                  OTP for <span className="font-mono text-indigo-600 font-medium">{activeOtpAlert.email}</span>:
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-sm font-bold tracking-widest px-2.5 py-1 bg-indigo-50 rounded-md text-indigo-700 border border-indigo-200">
                {activeOtpAlert.otp}
              </span>
              <button
                onClick={() => handleCopyOtp(activeOtpAlert.otp)}
                className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-900 transition-colors"
                title="Copy OTP"
              >
                {copiedOtp ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Login Card Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 shadow-xl shadow-indigo-500/20 text-white mb-4">
            <Sparkles className="w-7 h-7 fill-white stroke-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">
            GOD <span className="text-indigo-600">LIGHT</span>
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Work & Employee Performance Management System
          </p>
        </div>

        {/* Auth Box */}
        <div className="bg-white border border-slate-200 py-8 px-4 shadow-xl rounded-2xl sm:px-10">
          
          {/* Dual Portal Tabs (Admin vs Employee) */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => handleTabSwitch('admin')}
              className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              <span>Admin Portal</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabSwitch('employee')}
              className={`flex items-center justify-center space-x-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'employee'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>Employee Portal</span>
            </button>
          </div>

          {/* Form */}
          <form className="space-y-4" onSubmit={handleLoginSubmit}>
            
            {/* Error or Success notification */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}
            {successMessage && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* User ID / Email input */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {activeTab === 'admin' ? 'Admin ID or Email' : 'Employee ID or Email'}
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  {activeTab === 'admin' ? <Shield className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={activeTab === 'admin' ? 'e.g. ADMIN001 or admin@godlight.io' : 'e.g. EMP101 or sarah.j@godlight.io'}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all font-mono"
                  required
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(true);
                    setForgotEmail(activeTab === 'admin' ? 'admin@godlight.io' : 'sarah.j@godlight.io');
                    setForgotStatusMsg(null);
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-700 transition-colors font-medium hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-md shadow-indigo-500/20 transition-all hover:scale-[1.01] active:scale-[0.99] mt-2 cursor-pointer"
            >
              <span>Sign In to {activeTab === 'admin' ? 'Admin Portal' : 'Employee Workspace'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Fill Presets for Seamless Testing */}
          <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 text-center mb-3">
              ⚡ Quick One-Click Demo Logins
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('admin', 'ADMIN001', 'admin123')}
                className="p-2.5 text-left bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 rounded-xl text-xs transition-all group"
              >
                <div className="flex items-center space-x-1.5 text-indigo-700 font-semibold">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Master Admin</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">ADMIN001 / admin123</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('employee', 'EMP101', 'emp101password')}
                className="p-2.5 text-left bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 rounded-xl text-xs transition-all group"
              >
                <div className="flex items-center space-x-1.5 text-blue-700 font-semibold">
                  <User className="w-3.5 h-3.5" />
                  <span>Sarah (UI/UX)</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">EMP101 / emp101...</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('employee', 'EMP102', 'emp102password')}
                className="p-2.5 text-left bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs transition-all group"
              >
                <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
                  <User className="w-3.5 h-3.5" />
                  <span>David (FullStack)</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">EMP102 / emp102...</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('employee', 'EMP104', 'emp104password')}
                className="p-2.5 text-left bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs transition-all group"
              >
                <div className="flex items-center space-x-1.5 text-emerald-700 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Marcus (Free)</span>
                </div>
                <span className="text-[10px] text-slate-500 font-mono block mt-0.5">EMP104 / emp104...</span>
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Forgot Password OTP Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display">Reset Password via OTP</h3>
                  <p className="text-xs text-slate-500">Verification code will be sent to email</p>
                </div>
              </div>
              <button
                onClick={() => setShowForgotModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-mono p-1"
              >
                ✕
              </button>
            </div>

            {forgotStatusMsg && (
              <div className={`mt-4 p-3 rounded-xl text-xs flex items-start space-x-2 ${
                forgotStatusMsg.type === 'error' 
                  ? 'bg-rose-50 border border-rose-200 text-rose-700' 
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-700'
              }`}>
                {forgotStatusMsg.type === 'error' ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{forgotStatusMsg.text}</span>
              </div>
            )}

            {forgotStep === 'request' ? (
              <form onSubmit={handleRequestOtp} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Registered Email Address
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. admin@godlight.io"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 font-mono"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    We will simulate sending a 6-digit OTP code to this address.
                  </p>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20 flex items-center space-x-1.5"
                  >
                    <span>Send OTP Code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    6-Digit OTP Code
                  </label>
                  <div className="relative rounded-xl shadow-xs">
                    <input
                      type="text"
                      maxLength={6}
                      value={forgotOtp}
                      onChange={(e) => setForgotOtp(e.target.value)}
                      placeholder="e.g. 849201"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-center text-lg font-mono tracking-widest text-indigo-600 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 font-bold"
                      required
                    />
                  </div>
                  <div className="flex justify-between items-center mt-1 text-[11px] text-slate-500">
                    <span>Check simulated alert banner at top</span>
                    <button
                      type="button"
                      onClick={() => {
                        const res = requestPasswordOtp(forgotEmail);
                        if (res.otp) setForgotOtp(res.otp);
                      }}
                      className="text-indigo-600 hover:underline flex items-center space-x-1 font-medium"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Resend OTP</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                    required
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep('request')}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-500/20"
                  >
                    Set New Password
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
