import React, { useState } from 'react';
import { 
  Shield, 
  User, 
  UserPlus, 
  Trash2, 
  Edit3, 
  Search, 
  Filter, 
  Mail, 
  Briefcase, 
  Calendar, 
  Sparkles,
  Phone,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminUser, EmployeeUser } from '../../types';
import { EmployeeDetailModal } from './EmployeeDetailModal';

export const ManageAdminsAndEmployees: React.FC = () => {
  const { admins, employees, addAdmin, deleteAdmin, addEmployee, deleteEmployee } = useApp();

  const [activeTab, setActiveTab] = useState<'employees' | 'admins'>('employees');
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  // Modals
  const [showAddAdminModal, setShowAddAdminModal] = useState(false);
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeUser | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<{ id: string; name: string; role: 'admin' | 'employee' } | null>(null);

  // New Admin Form State
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('System Administrator');
  const [newAdminPassword, setNewAdminPassword] = useState('admin123');

  // New Employee Form State
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpEmail, setNewEmpEmail] = useState('');
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpSpecialised, setNewEmpSpecialised] = useState('');
  const [newEmpDepartment, setNewEmpDepartment] = useState('Software Engineering');
  const [newEmpPassword, setNewEmpPassword] = useState('emp123password');
  const [newEmpPhone, setNewEmpPhone] = useState('+1 (555) 000-0000');
  const [newEmpBaseSalary, setNewEmpBaseSalary] = useState(6000);

  // Filtered employees
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.specialisedAt.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  // Filtered admins
  const filteredAdmins = admins.filter(admin => {
    return (
      admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.adminId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  // Get distinct departments for filter dropdown
  const departments = ['all', ...Array.from(new Set(employees.map(e => e.department)))];

  // Submit new admin
  const handleAddAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminId.trim() || !newAdminEmail.trim()) return;

    addAdmin({
      adminId: newAdminId.toUpperCase().trim(),
      name: newAdminName.trim() || `Admin ${newAdminId}`,
      email: newAdminEmail.trim().toLowerCase(),
      role: newAdminRole,
      password: newAdminPassword || 'admin123',
    });

    // Reset & close
    setNewAdminId('');
    setNewAdminEmail('');
    setNewAdminName('');
    setShowAddAdminModal(false);
  };

  // Submit new employee
  const handleAddEmployeeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpId.trim() || !newEmpEmail.trim() || !newEmpSpecialised.trim()) return;

    addEmployee({
      employeeId: newEmpId.toUpperCase().trim(),
      name: newEmpName.trim() || `Employee ${newEmpId}`,
      email: newEmpEmail.trim().toLowerCase(),
      specialisedAt: newEmpSpecialised.trim(),
      department: newEmpDepartment.trim(),
      password: newEmpPassword || 'emp123password',
      phone: newEmpPhone,
      baseSalary: newEmpBaseSalary,
      status: 'active',
    });

    // Reset & close
    setNewEmpId('');
    setNewEmpEmail('');
    setNewEmpName('');
    setNewEmpSpecialised('');
    setShowAddEmployeeModal(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirmUser) return;
    if (deleteConfirmUser.role === 'admin') {
      deleteAdmin(deleteConfirmUser.id);
    } else {
      deleteEmployee(deleteConfirmUser.id);
    }
    setDeleteConfirmUser(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-display">Manage Administrators &amp; Employees</h1>
          <p className="text-xs text-slate-500 mt-1">
            Maintain team directory, update employee profiles, manage credentials, and audit monthly salaries.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddAdminModal(true)}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-indigo-700 border border-slate-200 text-xs font-semibold transition-all shadow-xs"
          >
            <Shield className="w-3.5 h-3.5 text-indigo-600" />
            <span>+ Add Admin</span>
          </button>

          <button
            onClick={() => setShowAddEmployeeModal(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all hover:scale-[1.01]"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Add Employee</span>
          </button>
        </div>
      </div>

      {/* Directory Tab Switcher & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Tab Buttons */}
        <div className="flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 w-full sm:w-auto shadow-xs">
          <button
            onClick={() => setActiveTab('employees')}
            className={`flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'employees'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Employees ({employees.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('admins')}
            className={`flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'admins'
                ? 'bg-white text-indigo-700 shadow-xs font-bold border border-slate-200/50'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admins ({admins.length})</span>
          </button>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, name, or skill..."
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
            />
          </div>

          {activeTab === 'employees' && departments.length > 2 && (
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-xs"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>
                  {dept === 'all' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          )}
        </div>

      </div>

      {/* Main Dataset Display Area */}
      {activeTab === 'employees' ? (
        
        /* Employees List View */
        <div className="space-y-3">
          {filteredEmployees.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-xs">
              <User className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No employees match your search criteria</p>
              <p className="text-xs text-slate-500 mt-1">Try refining your search terms or add a new employee.</p>
            </div>
          ) : (
            filteredEmployees.map(emp => (
              <div
                key={emp.id}
                className="group p-4 bg-white hover:bg-slate-50/70 border border-slate-200 hover:border-indigo-300 rounded-2xl shadow-xs transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                
                {/* Left: Avatar & Identity */}
                <div className="flex items-center space-x-3.5">
                  <div className="relative shrink-0">
                    {emp.avatar ? (
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-xs"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-700 font-display">
                        {emp.name.split(' ').map(n => n[0]).join('')}
                      </div>
                    )}
                    <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-white ${
                      emp.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`} />
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-bold text-slate-900 font-display group-hover:text-indigo-600 transition-colors">
                        {emp.name}
                      </h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {emp.employeeId}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span className="font-mono text-[11px] text-slate-600">{emp.email}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-slate-700 font-medium">{emp.department}</span>
                    </p>

                    <div className="mt-1 flex items-center space-x-2">
                      <span className="text-[11px] text-indigo-700 font-medium bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        🎯 Specialised at: <span className="text-slate-800 font-semibold">{emp.specialisedAt}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions (Pencil & Delete Icon as requested) */}
                <div className="flex items-center space-x-2 self-end md:self-center shrink-0">
                  
                  {/* Pencil Icon -> Opens Employee Detail Page */}
                  <button
                    type="button"
                    onClick={() => setEditingEmployee(emp)}
                    className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-all shadow-xs cursor-pointer"
                    title="Edit employee details, photo, and salary records"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Edit Profile & Salary</span>
                  </button>

                  {/* Delete Icon -> Removes from dataset */}
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmUser({ id: emp.id, name: emp.name, role: 'employee' })}
                    className="p-2 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors shadow-xs cursor-pointer"
                    title="Delete employee from dataset"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            ))
          )}
        </div>

      ) : (

        /* Admins List View */
        <div className="space-y-3">
          {filteredAdmins.length === 0 ? (
            <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl shadow-xs">
              <Shield className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No administrators match your search</p>
            </div>
          ) : (
            filteredAdmins.map(admin => (
              <div
                key={admin.id}
                className="p-4 bg-white border border-slate-200 rounded-2xl shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-3.5">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-700 font-display">
                    {admin.name.split(' ').map(n => n[0]).join('')}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-sm font-bold text-slate-900 font-display">{admin.name}</h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {admin.adminId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <span className="font-mono text-[11px] text-slate-600">{admin.email}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-indigo-600 font-medium">{admin.role}</span>
                    </p>
                  </div>
                </div>

                {/* Delete button (cannot delete the only remaining admin) */}
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    disabled={admins.length <= 1}
                    onClick={() => setDeleteConfirmUser({ id: admin.id, name: admin.name, role: 'admin' })}
                    className="p-2 rounded-lg bg-white hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-colors shadow-xs disabled:opacity-40 disabled:pointer-events-none"
                    title={admins.length <= 1 ? 'Cannot delete root admin' : 'Delete administrator'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      )}

      {/* Add Admin Modal */}
      {showAddAdminModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900 font-display">Add Administrator</h3>
              </div>
              <button
                onClick={() => setShowAddAdminModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddAdminSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Admin ID (e.g. ADMIN003)</label>
                <input
                  type="text"
                  value={newAdminId}
                  onChange={(e) => setNewAdminId(e.target.value)}
                  placeholder="ADMIN003"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Corresponding Mail ID</label>
                <input
                  type="email"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="admin.name@godlight.io"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="e.g. Evelyn Reed"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Admin Role Title</label>
                <input
                  type="text"
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value)}
                  placeholder="e.g. Security & Operations Admin"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Initial Password</label>
                <input
                  type="password"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddAdminModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Add Admin to GOD LIGHT
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {showAddEmployeeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold text-slate-900 font-display">Add Employee</h3>
              </div>
              <button
                onClick={() => setShowAddEmployeeModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddEmployeeSubmit} className="mt-4 space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Employee ID (e.g. EMP105)</label>
                <input
                  type="text"
                  value={newEmpId}
                  onChange={(e) => setNewEmpId(e.target.value)}
                  placeholder="EMP105"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 uppercase"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Mail ID</label>
                <input
                  type="email"
                  value={newEmpEmail}
                  onChange={(e) => setNewEmpEmail(e.target.value)}
                  placeholder="emp.name@godlight.io"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Full Legal Name</label>
                <input
                  type="text"
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  placeholder="e.g. Jordan Miller"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Specialised At</label>
                <input
                  type="text"
                  value={newEmpSpecialised}
                  onChange={(e) => setNewEmpSpecialised(e.target.value)}
                  placeholder="e.g. Backend Cloud Architecture, Motion Design"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Department</label>
                  <input
                    type="text"
                    value={newEmpDepartment}
                    onChange={(e) => setNewEmpDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Base Monthly Salary ($)</label>
                  <input
                    type="number"
                    value={newEmpBaseSalary}
                    onChange={(e) => setNewEmpBaseSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Initial Fixed Password</label>
                <input
                  type="password"
                  value={newEmpPassword}
                  onChange={(e) => setNewEmpPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddEmployeeModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-xs"
                >
                  Save & Register Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 shadow-xl text-center">
            <div className="w-12 h-12 rounded-xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">Delete {deleteConfirmUser.role === 'admin' ? 'Administrator' : 'Employee'}?</h3>
            <p className="text-xs text-slate-600 mt-2">
              Are you sure you want to permanently remove <span className="text-slate-900 font-semibold">{deleteConfirmUser.name}</span> from the GOD LIGHT dataset?
            </p>
            <div className="flex items-center justify-center space-x-3 mt-5">
              <button
                onClick={() => setDeleteConfirmUser(null)}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Employee Detail Page / Modal */}
      {editingEmployee && (
        <EmployeeDetailModal
          employee={editingEmployee}
          onClose={() => setEditingEmployee(null)}
        />
      )}

    </div>
  );
};
