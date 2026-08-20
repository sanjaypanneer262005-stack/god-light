import React, { useState } from 'react';
import { 
  EmployeeUser, 
  SalaryRecord 
} from '../../types';
import { useApp } from '../../context/AppContext';
import { 
  User, 
  Upload, 
  Trash2, 
  FileText, 
  DollarSign, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Briefcase, 
  AlertTriangle, 
  Edit3, 
  Plus, 
  Check, 
  Save, 
  ExternalLink,
  ShieldAlert,
  Clock,
  Sparkles
} from 'lucide-react';

interface EmployeeDetailModalProps {
  employee: EmployeeUser;
  onClose: () => void;
}

export const EmployeeDetailModal: React.FC<EmployeeDetailModalProps> = ({ employee, onClose }) => {
  const { 
    updateEmployee, 
    salaryRecords, 
    addSalaryRecord, 
    updateSalaryRecord, 
    deleteSalaryRecord 
  } = useApp();

  // Employee profile form state
  const [formData, setFormData] = useState<Partial<EmployeeUser>>({
    name: employee.name,
    email: employee.email,
    employeeId: employee.employeeId,
    specialisedAt: employee.specialisedAt,
    department: employee.department,
    dob: employee.dob || '1996-05-15',
    phone: employee.phone || '+1 (555) 000-0000',
    address: employee.address || '',
    joiningDate: employee.joiningDate || '2025-01-01',
    roleTitle: employee.roleTitle || 'Specialist',
    emergencyContact: employee.emergencyContact || '',
    notes: employee.notes || '',
    status: employee.status || 'active',
    baseSalary: employee.baseSalary || 6000,
    avatar: employee.avatar || '',
    resumeFileName: employee.resumeFileName || 'Resume_Document.pdf',
    resumeUrl: employee.resumeUrl || '#',
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Salary Sub-Modal States
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [editingSalaryRecord, setEditingSalaryRecord] = useState<SalaryRecord | null>(null);

  // New/Edit Salary Form state
  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
  const [salaryMonth, setSalaryMonth] = useState(currentMonthName);
  const [salaryYear, setSalaryYear] = useState(new Date().getFullYear());
  const [salaryTotal, setSalaryTotal] = useState<number>(formData.baseSalary || 6000);
  const [penaltiesCount, setPenaltiesCount] = useState<number>(0);
  const [penaltyUnitCost, setPenaltyUnitCost] = useState<number>(150);
  const [salaryPaidDate, setSalaryPaidDate] = useState(new Date().toISOString().split('T')[0]);
  const [salaryStatus, setSalaryStatus] = useState<'paid' | 'pending' | 'processing'>('paid');
  const [salaryNotes, setSalaryNotes] = useState('');

  // Filter salary records for this employee
  const employeeSalaries = salaryRecords
    .filter(s => s.employeeId === employee.id || s.employeeId === employee.employeeId)
    .sort((a, b) => (b.year !== a.year ? b.year - a.year : b.month.localeCompare(a.month)));

  // Avatar upload handler (Supports local image upload)
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setFormData(prev => ({ ...prev, avatar: '' }));
  };

  // Resume upload handler
  const handleResumeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        resumeFileName: file.name,
        resumeUrl: URL.createObjectURL(file)
      }));
    }
  };

  // Save full profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateEmployee(employee.id, formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  // Open Salary Modal for Adding new month
  const handleOpenAddSalary = () => {
    setEditingSalaryRecord(null);
    setSalaryMonth(new Date().toLocaleString('default', { month: 'long', year: 'numeric' }));
    setSalaryYear(new Date().getFullYear());
    setSalaryTotal(formData.baseSalary || 6000);
    setPenaltiesCount(0);
    setPenaltyUnitCost(150);
    setSalaryPaidDate(new Date().toISOString().split('T')[0]);
    setSalaryStatus('paid');
    setSalaryNotes('Regular monthly disbursement.');
    setShowSalaryModal(true);
  };

  // Open Salary Modal for Editing existing record
  const handleOpenEditSalary = (rec: SalaryRecord) => {
    setEditingSalaryRecord(rec);
    setSalaryMonth(rec.month);
    setSalaryYear(rec.year);
    setSalaryTotal(rec.totalSalary);
    setPenaltiesCount(rec.noOfPenalties);
    setPenaltyUnitCost(rec.penaltyRate || 150);
    setSalaryPaidDate(rec.paidDate || new Date().toISOString().split('T')[0]);
    setSalaryStatus(rec.status);
    setSalaryNotes(rec.notes || '');
    setShowSalaryModal(true);
  };

  // Save Salary Record
  const handleSaveSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedReduced = penaltiesCount * penaltyUnitCost;
    const netSalaryGiven = Math.max(0, salaryTotal - calculatedReduced);

    if (editingSalaryRecord) {
      updateSalaryRecord(editingSalaryRecord.id, {
        month: salaryMonth,
        year: salaryYear,
        totalSalary: salaryTotal,
        noOfPenalties: penaltiesCount,
        penaltyRate: penaltyUnitCost,
        amountReduced: calculatedReduced,
        salaryGiven: netSalaryGiven,
        paidDate: salaryPaidDate,
        status: salaryStatus,
        notes: salaryNotes,
      });
    } else {
      addSalaryRecord({
        employeeId: employee.id,
        month: salaryMonth,
        year: salaryYear,
        totalSalary: salaryTotal,
        noOfPenalties: penaltiesCount,
        penaltyRate: penaltyUnitCost,
        amountReduced: calculatedReduced,
        salaryGiven: netSalaryGiven,
        paidDate: salaryPaidDate,
        status: salaryStatus,
        notes: salaryNotes,
      });
    }
    setShowSalaryModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-4xl w-full my-auto shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header */}
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold font-mono">
              {employee.employeeId}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-900 font-display">{formData.name}</h2>
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                  formData.status === 'active' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  {formData.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {formData.department} • <span className="text-indigo-600 font-medium">{formData.specialisedAt}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors text-sm font-bold shadow-xs"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-8 divide-y divide-slate-100">
          
          {/* Section 1: Profile & Identity */}
          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {saveSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center space-x-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Employee details and profile picture updated successfully! Synchronized across portals.</span>
              </div>
            )}

            {/* Avatar & Basic Media Box */}
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="relative group shrink-0">
                {formData.avatar ? (
                  <img
                    src={formData.avatar}
                    alt={formData.name}
                    className="w-24 h-24 rounded-2xl object-cover border-2 border-indigo-200 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-2xl font-bold text-indigo-700 font-display shadow-xs">
                    {formData.name ? formData.name.split(' ').map(n => n[0]).join('') : 'EM'}
                  </div>
                )}
                {formData.avatar && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="absolute -top-2 -right-2 p-1.5 rounded-full bg-rose-600 text-white shadow-md hover:bg-rose-700 transition-colors"
                    title="Remove Profile Picture"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h4 className="text-sm font-bold text-slate-900">Employee Profile Picture</h4>
                <p className="text-xs text-slate-500 mt-0.5 max-w-md">
                  Upload or change the employee&apos;s display avatar. This picture is visible to both administrators and on the employee&apos;s personal dashboard when they log in.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-colors shadow-xs">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="hidden"
                    />
                  </label>
                  {formData.avatar && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-600 border border-slate-200 text-xs font-semibold transition-colors shadow-xs"
                    >
                      Reset to Default Initials
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Grid Form Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Corporate Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Specialised At / Core Expertise</label>
                <input
                  type="text"
                  value={formData.specialisedAt}
                  onChange={(e) => setFormData(prev => ({ ...prev, specialisedAt: e.target.value }))}
                  placeholder="e.g. UI/UX Design, React APIs, QA Auditing"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth (DOB)</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date of Joining</label>
                <input
                  type="date"
                  value={formData.joiningDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, joiningDate: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Base Monthly Salary ($ USD)</label>
                <input
                  type="number"
                  value={formData.baseSalary}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseSalary: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Residential Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="e.g. 742 Evergreen Terrace, Springfield"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Emergency Contact &amp; Relation</label>
                <input
                  type="text"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                  placeholder="e.g. Spouse / Parent - Contact Number"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Employment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                >
                  <option value="active">Active (On Active Duty)</option>
                  <option value="on_leave">On Leave</option>
                  <option value="inactive">Inactive / Offboarded</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Internal Admin Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Performance track records, technical strengths, etc."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>
            </div>

            {/* Resume Upload and View Area */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-900">Employee Resume / CV Document</h5>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    {formData.resumeFileName || 'No resume uploaded yet.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors shadow-xs">
                  <Upload className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Upload Resume</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Save Profile Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center space-x-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all hover:scale-[1.01]"
              >
                <Save className="w-4 h-4" />
                <span>Save Employee Profile Changes</span>
              </button>
            </div>
          </form>

          {/* Section 2: SALARY SECTION AT BOTTOM (Datasheet with 4 columns + Upload for this month) */}
          <div className="pt-8 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 font-display">
                    Monthly Salary Datasheet
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Track monthly earnings, penalties, deductions, and net salary disbursement.
                </p>
              </div>

              {/* Upload for This Month Button */}
              <button
                type="button"
                onClick={handleOpenAddSalary}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Upload for This Month</span>
              </button>
            </div>

            {/* Salary Datasheet Table */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Month &amp; Cycle</th>
                      <th className="py-3 px-4 text-right text-slate-900">1. Total Salary</th>
                      <th className="py-3 px-4 text-center text-amber-600">2. No. of Penalties</th>
                      <th className="py-3 px-4 text-right text-rose-600">3. Amount Reduced</th>
                      <th className="py-3 px-4 text-right text-emerald-600 font-bold">4. Salary Given</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {employeeSalaries.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-xs text-slate-500 font-sans">
                          No salary statements logged yet for this employee. Click &ldquo;+ Upload for This Month&rdquo; to add one.
                        </td>
                      </tr>
                    ) : (
                      employeeSalaries.map(record => (
                        <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                          <td className="py-3 px-4 text-slate-900 font-sans font-medium">
                            {record.month}
                            {record.notes && (
                              <span className="block text-[10px] text-slate-500 italic mt-0.5 truncate max-w-[160px]">
                                {record.notes}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 font-bold">
                            ${record.totalSalary.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-bold text-xs ${
                              record.noOfPenalties > 0 
                                ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                                : 'bg-slate-100 text-slate-700'
                            }`}>
                              {record.noOfPenalties}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right text-rose-600 font-medium">
                            {record.amountReduced > 0 ? `-$${record.amountReduced.toLocaleString()}` : '$0'}
                          </td>
                          <td className="py-3 px-4 text-right text-emerald-600 font-bold text-sm bg-emerald-50/40">
                            ${record.salaryGiven.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-bold uppercase tracking-wider ${
                              record.status === 'paid'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {record.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center space-x-1.5 font-sans">
                              <button
                                type="button"
                                onClick={() => handleOpenEditSalary(record)}
                                className="p-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-indigo-600 border border-slate-200 transition-colors shadow-xs"
                                title="Edit salary record"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteSalaryRecord(record.id)}
                                className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 transition-colors shadow-xs"
                                title="Delete record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Pop-up datasheet modal for adding/editing a month's salary */}
      {showSalaryModal && (
        <div className="fixed inset-0 z-60 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-indigo-600" />
                <h4 className="text-base font-bold text-slate-900 font-display">
                  {editingSalaryRecord ? 'Edit Month Salary Record' : 'Upload This Month Salary'}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowSalaryModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSalarySubmit} className="mt-4 space-y-4 text-xs">
              
              <div>
                <label className="block text-slate-700 font-medium mb-1">Month &amp; Year Label</label>
                <input
                  type="text"
                  value={salaryMonth}
                  onChange={(e) => setSalaryMonth(e.target.value)}
                  placeholder="e.g. August 2026"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">1. Total Salary ($)</label>
                  <input
                    type="number"
                    value={salaryTotal}
                    onChange={(e) => setSalaryTotal(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">2. No. of Penalties</label>
                  <input
                    type="number"
                    min={0}
                    value={penaltiesCount}
                    onChange={(e) => setPenaltiesCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-amber-600 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Penalty Deduction Rate ($/ea)</label>
                  <input
                    type="number"
                    value={penaltyUnitCost}
                    onChange={(e) => setPenaltyUnitCost(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">3. Amount Reduced</label>
                  <div className="w-full px-3 py-2 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 font-mono font-bold">
                    -${(penaltiesCount * penaltyUnitCost).toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Dynamic Calculation preview box */}
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between">
                <span className="text-emerald-800 font-semibold">4. Net Salary Given:</span>
                <span className="text-emerald-700 font-mono font-extrabold text-base">
                  ${Math.max(0, salaryTotal - (penaltiesCount * penaltyUnitCost)).toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Disbursement Date</label>
                  <input
                    type="date"
                    value={salaryPaidDate}
                    onChange={(e) => setSalaryPaidDate(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">Payment Status</label>
                  <select
                    value={salaryStatus}
                    onChange={(e) => setSalaryStatus(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                  >
                    <option value="paid">Paid (Disbursed)</option>
                    <option value="pending">Pending Review</option>
                    <option value="processing">Processing Wire</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Notes / Remarks</label>
                <input
                  type="text"
                  value={salaryNotes}
                  onChange={(e) => setSalaryNotes(e.target.value)}
                  placeholder="e.g. Regular monthly disbursement, direct deposit."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSalaryModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Save Salary Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
