import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { 
  AdminUser, 
  EmployeeUser, 
  SalaryRecord, 
  FileTask, 
  ChatMessage, 
  BroadcastAnnouncement, 
  NotificationItem, 
  UserRole,
  TaskStatus
} from '../types';
import { 
  INITIAL_ADMINS, 
  INITIAL_EMPLOYEES, 
  INITIAL_SALARY_RECORDS, 
  INITIAL_FILE_TASKS, 
  INITIAL_CHATS, 
  INITIAL_ANNOUNCEMENTS, 
  INITIAL_NOTIFICATIONS 
} from '../data/initialData';

interface OtpState {
  email: string;
  otp: string;
  expiresAt: number;
}

interface AppContextType {
  currentUser: (AdminUser | EmployeeUser) | null;
  currentRole: UserRole | null;
  isAuthenticated: boolean;
  
  admins: AdminUser[];
  employees: EmployeeUser[];
  salaryRecords: SalaryRecord[];
  fileTasks: FileTask[];
  chats: ChatMessage[];
  announcements: BroadcastAnnouncement[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  
  // Auth operations
  login: (identifier: string, password: string, role: UserRole) => { success: boolean; message: string };
  logout: () => void;
  switchUser: (role: UserRole, id: string) => void;
  requestPasswordOtp: (email: string) => { success: boolean; message: string; otp?: string };
  verifyOtpAndResetPassword: (email: string, otp: string, newPassword: string) => { success: boolean; message: string };
  
  // Admin operations: Manage Users
  addAdmin: (data: Omit<AdminUser, 'id' | 'createdAt'>) => AdminUser;
  deleteAdmin: (adminId: string) => void;
  addEmployee: (data: Omit<EmployeeUser, 'id' | 'createdAt'>) => EmployeeUser;
  updateEmployee: (employeeId: string, data: Partial<EmployeeUser>) => void;
  deleteEmployee: (employeeId: string) => void;
  
  // Admin operations: Salary Management
  addSalaryRecord: (data: Omit<SalaryRecord, 'id' | 'updatedAt'>) => SalaryRecord;
  updateSalaryRecord: (recordId: string, data: Partial<SalaryRecord>) => void;
  deleteSalaryRecord: (recordId: string) => void;
  
  // File Task operations (Distribution & Submission)
  distributeFileTask: (data: {
    fileId: string;
    title: string;
    description: string;
    assignedToEmployeeId: string;
    deadline: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    originalFileName?: string;
    originalFileSize?: string;
    originalFileUrl?: string;
  }) => FileTask;
  
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  
  submitFileTask: (taskId: string, submission: {
    submittedFileName: string;
    submittedFileSize?: string;
    submittedFileUrl?: string;
    employeeNotes?: string;
  }) => void;
  
  deleteTask: (taskId: string) => void;
  
  // Communication
  sendChatMessage: (receiverId: string, text: string, attachmentName?: string) => ChatMessage;
  createAnnouncement: (data: { title: string; content: string; priority: 'general' | 'important' | 'urgent'; pinned?: boolean }) => BroadcastAnnouncement;
  
  // Notification management
  markNotificationAsRead: (notificationId: string) => void;
  markAllNotificationsAsRead: () => void;
  
  // Utilities
  resetToDemoData: () => void;
  activeOtpAlert: OtpState | null;
  dismissOtpAlert: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CURRENT_USER: 'godlight_current_user_v1',
  CURRENT_ROLE: 'godlight_current_role_v1',
  ADMINS: 'godlight_admins_v1',
  EMPLOYEES: 'godlight_employees_v1',
  SALARY: 'godlight_salary_v1',
  TASKS: 'godlight_tasks_v1',
  CHATS: 'godlight_chats_v1',
  ANNOUNCEMENTS: 'godlight_announcements_v1',
  NOTIFICATIONS: 'godlight_notifications_v1',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial data from localStorage or fallback
  const [admins, setAdmins] = useState<AdminUser[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ADMINS);
    return saved ? JSON.parse(saved) : INITIAL_ADMINS;
  });

  const [employees, setEmployees] = useState<EmployeeUser[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EMPLOYEES);
    return saved ? JSON.parse(saved) : INITIAL_EMPLOYEES;
  });

  const [salaryRecords, setSalaryRecords] = useState<SalaryRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALARY);
    return saved ? JSON.parse(saved) : INITIAL_SALARY_RECORDS;
  });

  const [fileTasks, setFileTasks] = useState<FileTask[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    return saved ? JSON.parse(saved) : INITIAL_FILE_TASKS;
  });

  const [chats, setChats] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CHATS);
    return saved ? JSON.parse(saved) : INITIAL_CHATS;
  });

  const [announcements, setAnnouncements] = useState<BroadcastAnnouncement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [currentRole, setCurrentRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE);
    return (saved as UserRole) || 'admin';
  });

  const [currentUser, setCurrentUser] = useState<(AdminUser | EmployeeUser) | null>(() => {
    const savedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (savedUser) {
      return JSON.parse(savedUser);
    }
    // Default to the first admin for smooth initial experience
    return INITIAL_ADMINS[0];
  });

  const [activeOtpAlert, setActiveOtpAlert] = useState<OtpState | null>(null);

  // Sync state changes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EMPLOYEES, JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALARY, JSON.stringify(salaryRecords));
  }, [salaryRecords]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(fileTasks));
  }, [fileTasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
    if (currentRole) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, currentRole);
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_ROLE);
    }
  }, [currentUser, currentRole]);

  // Keep currentUser state in sync with updated employee or admin profiles
  useEffect(() => {
    if (!currentUser) return;
    if (currentRole === 'admin') {
      const freshAdmin = admins.find(a => a.id === currentUser.id);
      if (freshAdmin) setCurrentUser(freshAdmin);
    } else if (currentRole === 'employee') {
      const freshEmployee = employees.find(e => e.id === currentUser.id);
      if (freshEmployee) setCurrentUser(freshEmployee);
    }
  }, [admins, employees]);

  // Notifications filtering & count
  const unreadNotificationCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter(n => {
      const matchesUser = n.recipientId === currentUser.id || n.recipientId === 'all';
      const matchesRole = !n.recipientRole || n.recipientRole === currentRole;
      return matchesUser && matchesRole && !n.read;
    }).length;
  }, [notifications, currentUser, currentRole]);

  // Authentication: Login
  const login = (identifier: string, pass: string, role: UserRole) => {
    const trimmedId = identifier.trim().toLowerCase();
    const trimmedPass = pass.trim();

    if (role === 'admin') {
      const admin = admins.find(
        a => a.adminId.toLowerCase() === trimmedId || a.email.toLowerCase() === trimmedId
      );

      if (!admin) {
        return { success: false, message: 'No administrator account found with this ID or Email.' };
      }

      if (admin.password && admin.password !== trimmedPass) {
        return { success: false, message: 'Invalid password for this administrator account.' };
      }

      setCurrentUser(admin);
      setCurrentRole('admin');
      return { success: true, message: `Welcome back, ${admin.name}!` };
    } else {
      const employee = employees.find(
        e => e.employeeId.toLowerCase() === trimmedId || e.email.toLowerCase() === trimmedId
      );

      if (!employee) {
        return { success: false, message: 'No employee account found with this ID or Email.' };
      }

      if (employee.password && employee.password !== trimmedPass) {
        return { success: false, message: 'Invalid password. Please check credentials or contact Admin.' };
      }

      setCurrentUser(employee);
      setCurrentRole('employee');
      return { success: true, message: `Welcome to GOD LIGHT, ${employee.name}!` };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentRole(null);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ROLE);
  };

  const switchUser = (role: UserRole, id: string) => {
    if (role === 'admin') {
      const found = admins.find(a => a.id === id || a.adminId === id);
      if (found) {
        setCurrentUser(found);
        setCurrentRole('admin');
      }
    } else {
      const found = employees.find(e => e.id === id || e.employeeId === id);
      if (found) {
        setCurrentUser(found);
        setCurrentRole('employee');
      }
    }
  };

  // Forgot Password: OTP Generation
  const requestPasswordOtp = (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const admin = admins.find(a => a.email.toLowerCase() === normalizedEmail);
    const employee = employees.find(e => e.email.toLowerCase() === normalizedEmail);

    if (!admin && !employee) {
      return { success: false, message: 'No account registered with this email address.' };
    }

    // Generate random 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpPayload: OtpState = {
      email: normalizedEmail,
      otp: generatedOtp,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 mins
    };

    setActiveOtpAlert(otpPayload);

    // Also add to in-app notifications
    const targetUser = admin || employee;
    if (targetUser) {
      const newNotif: NotificationItem = {
        id: `otp-${Date.now()}`,
        recipientId: targetUser.id,
        title: '🔐 Password Reset OTP Code',
        message: `Your verification code is: ${generatedOtp}. Valid for 10 minutes.`,
        type: 'broadcast',
        createdAt: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [newNotif, ...prev]);
    }

    return { 
      success: true, 
      message: `Verification code sent to ${normalizedEmail}!`, 
      otp: generatedOtp 
    };
  };

  const verifyOtpAndResetPassword = (email: string, otpInput: string, newPass: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedOtp = otpInput.trim();

    if (!activeOtpAlert || activeOtpAlert.email !== normalizedEmail) {
      return { success: false, message: 'No active OTP request found for this email. Please request a new code.' };
    }

    if (Date.now() > activeOtpAlert.expiresAt) {
      setActiveOtpAlert(null);
      return { success: false, message: 'The verification code has expired. Please request a new one.' };
    }

    if (activeOtpAlert.otp !== trimmedOtp) {
      return { success: false, message: 'Incorrect OTP code. Please check and re-enter.' };
    }

    // Update password in Admins or Employees
    let updated = false;
    setAdmins(prev => prev.map(admin => {
      if (admin.email.toLowerCase() === normalizedEmail) {
        updated = true;
        return { ...admin, password: newPass };
      }
      return admin;
    }));

    if (!updated) {
      setEmployees(prev => prev.map(emp => {
        if (emp.email.toLowerCase() === normalizedEmail) {
          updated = true;
          return { ...emp, password: newPass };
        }
        return emp;
      }));
    }

    setActiveOtpAlert(null);
    return { success: true, message: 'Password has been successfully updated! You can now log in.' };
  };

  const dismissOtpAlert = () => {
    setActiveOtpAlert(null);
  };

  // Manage Admins
  const addAdmin = (data: Omit<AdminUser, 'id' | 'createdAt'>): AdminUser => {
    const newAdmin: AdminUser = {
      ...data,
      id: `admin-${Date.now()}`,
      createdAt: new Date().toISOString(),
      avatar: data.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80`,
    };
    setAdmins(prev => [newAdmin, ...prev]);
    return newAdmin;
  };

  const deleteAdmin = (adminId: string) => {
    setAdmins(prev => prev.filter(a => a.id !== adminId && a.adminId !== adminId));
  };

  // Manage Employees
  const addEmployee = (data: Omit<EmployeeUser, 'id' | 'createdAt'>): EmployeeUser => {
    const newEmployee: EmployeeUser = {
      ...data,
      id: `emp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      avatar: data.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80`,
      status: data.status || 'active',
      joiningDate: data.joiningDate || new Date().toISOString().split('T')[0],
      baseSalary: data.baseSalary || 5000,
    };
    setEmployees(prev => [newEmployee, ...prev]);
    return newEmployee;
  };

  const updateEmployee = (employeeId: string, data: Partial<EmployeeUser>) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id === employeeId || emp.employeeId === employeeId) {
        return { ...emp, ...data };
      }
      return emp;
    }));
  };

  const deleteEmployee = (employeeId: string) => {
    setEmployees(prev => prev.filter(e => e.id !== employeeId && e.employeeId !== employeeId));
    // Also clean up salary records and tasks
    setSalaryRecords(prev => prev.filter(s => s.employeeId !== employeeId));
    setFileTasks(prev => prev.filter(t => t.assignedToEmployeeId !== employeeId));
  };

  // Salary Records Management
  const addSalaryRecord = (data: Omit<SalaryRecord, 'id' | 'updatedAt'>): SalaryRecord => {
    const calculatedGiven = data.totalSalary - data.amountReduced;
    const newRecord: SalaryRecord = {
      ...data,
      salaryGiven: calculatedGiven >= 0 ? calculatedGiven : 0,
      id: `sal-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setSalaryRecords(prev => [newRecord, ...prev]);

    // Send notification to employee
    const targetEmp = employees.find(e => e.id === data.employeeId || e.employeeId === data.employeeId);
    if (targetEmp) {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        recipientId: targetEmp.id,
        recipientRole: 'employee',
        title: `💵 Salary Statement: ${data.month}`,
        message: `Your salary record for ${data.month} has been published: $${newRecord.salaryGiven.toLocaleString()} disbursed.`,
        type: 'salary_updated',
        createdAt: new Date().toISOString(),
        read: false,
        relatedId: newRecord.id,
      };
      setNotifications(prev => [notif, ...prev]);
    }

    return newRecord;
  };

  const updateSalaryRecord = (recordId: string, data: Partial<SalaryRecord>) => {
    setSalaryRecords(prev => prev.map(rec => {
      if (rec.id === recordId) {
        const total = data.totalSalary !== undefined ? data.totalSalary : rec.totalSalary;
        const reduced = data.amountReduced !== undefined ? data.amountReduced : rec.amountReduced;
        const salaryGiven = data.salaryGiven !== undefined ? data.salaryGiven : (total - reduced);
        return {
          ...rec,
          ...data,
          totalSalary: total,
          amountReduced: reduced,
          salaryGiven: salaryGiven >= 0 ? salaryGiven : 0,
          updatedAt: new Date().toISOString(),
        };
      }
      return rec;
    }));
  };

  const deleteSalaryRecord = (recordId: string) => {
    setSalaryRecords(prev => prev.filter(r => r.id !== recordId));
  };

  // File Task Operations: Distribution & Submission
  const distributeFileTask = (data: {
    fileId: string;
    title: string;
    description: string;
    assignedToEmployeeId: string;
    deadline: string;
    priority: 'low' | 'medium' | 'high' | 'urgent';
    originalFileName?: string;
    originalFileSize?: string;
    originalFileUrl?: string;
  }): FileTask => {
    const adminUser = currentUser as AdminUser;
    const newTask: FileTask = {
      id: `task-${Date.now()}`,
      fileId: data.fileId.toUpperCase(),
      title: data.title,
      description: data.description,
      assignedToEmployeeId: data.assignedToEmployeeId,
      assignedByAdminId: adminUser ? adminUser.id : 'admin-1',
      assignedByName: adminUser ? adminUser.name : 'System Admin',
      assignedAt: new Date().toISOString(),
      deadline: data.deadline,
      status: 'waiting',
      priority: data.priority,
      originalFileName: data.originalFileName || `${data.fileId}_package.zip`,
      originalFileSize: data.originalFileSize || '2.4 MB',
      originalFileUrl: data.originalFileUrl || '#',
      originalFileType: 'application/octet-stream',
    };

    setFileTasks(prev => [newTask, ...prev]);

    // Send in-app notification to the employee
    const targetEmp = employees.find(e => e.id === data.assignedToEmployeeId || e.employeeId === data.assignedToEmployeeId);
    if (targetEmp) {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        recipientId: targetEmp.id,
        recipientRole: 'employee',
        title: `📁 New File Distributed: ${newTask.fileId}`,
        message: `Admin assigned you "${data.title}". Email sent to ${targetEmp.email}.`,
        type: 'file_assigned',
        createdAt: new Date().toISOString(),
        read: false,
        relatedId: newTask.id,
      };
      setNotifications(prev => [notif, ...prev]);
    }

    return newTask;
  };

  const updateTaskStatus = (taskId: string, status: TaskStatus) => {
    setFileTasks(prev => prev.map(t => {
      if (t.id === taskId || t.fileId === taskId) {
        return { ...t, status };
      }
      return t;
    }));
  };

  const submitFileTask = (taskId: string, submission: {
    submittedFileName: string;
    submittedFileSize?: string;
    submittedFileUrl?: string;
    employeeNotes?: string;
  }) => {
    const submittedTime = new Date().toISOString();
    let updatedTaskTitle = '';
    let employeeName = 'Employee';

    setFileTasks(prev => prev.map(t => {
      if (t.id === taskId || t.fileId === taskId) {
        updatedTaskTitle = t.title;
        const emp = employees.find(e => e.id === t.assignedToEmployeeId);
        if (emp) employeeName = emp.name;

        return {
          ...t,
          status: 'submitted',
          submittedAt: submittedTime,
          submittedFileName: submission.submittedFileName,
          submittedFileSize: submission.submittedFileSize || '3.5 MB',
          submittedFileUrl: submission.submittedFileUrl || '#',
          employeeNotes: submission.employeeNotes || 'Task completed and submitted.',
        };
      }
      return t;
    }));

    // Send notification to Admins
    const adminNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: 'all',
      recipientRole: 'admin',
      title: `✅ Work Submitted: ${submission.submittedFileName}`,
      message: `${employeeName} has completed and submitted deliverables for "${updatedTaskTitle || taskId}". Employee is now available for new assignments.`,
      type: 'file_submitted',
      createdAt: submittedTime,
      read: false,
      relatedId: taskId,
    };
    setNotifications(prev => [adminNotif, ...prev]);
  };

  const deleteTask = (taskId: string) => {
    setFileTasks(prev => prev.filter(t => t.id !== taskId && t.fileId !== taskId));
  };

  // Chats & Broadcast
  const sendChatMessage = (receiverId: string, text: string, attachmentName?: string): ChatMessage => {
    const sender = currentUser || { id: 'anon', name: 'User' };
    const receiverEmp = employees.find(e => e.id === receiverId || e.employeeId === receiverId);
    const receiverAdmin = admins.find(a => a.id === receiverId || a.adminId === receiverId);
    
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: sender.id,
      senderName: (sender as any).name || 'User',
      senderRole: currentRole || 'admin',
      receiverId: receiverId,
      receiverName: receiverEmp ? receiverEmp.name : (receiverAdmin ? receiverAdmin.name : 'Recipient'),
      text,
      timestamp: new Date().toISOString(),
      isRead: false,
      attachmentName,
    };

    setChats(prev => [...prev, newMsg]);

    // Notification to receiver
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: receiverId,
      title: `💬 New Message from ${newMsg.senderName}`,
      message: text.length > 60 ? `${text.slice(0, 60)}...` : text,
      type: 'chat_message',
      createdAt: new Date().toISOString(),
      read: false,
      relatedId: newMsg.id,
    };
    setNotifications(prev => [notif, ...prev]);

    return newMsg;
  };

  const createAnnouncement = (data: { title: string; content: string; priority: 'general' | 'important' | 'urgent'; pinned?: boolean }): BroadcastAnnouncement => {
    const admin = currentUser as AdminUser;
    const newAnn: BroadcastAnnouncement = {
      id: `ann-${Date.now()}`,
      authorId: admin ? admin.id : 'admin-1',
      authorName: admin ? admin.name : 'System Admin',
      title: data.title,
      content: data.content,
      priority: data.priority,
      createdAt: new Date().toISOString(),
      pinned: data.pinned ?? false,
    };

    setAnnouncements(prev => [newAnn, ...prev]);

    // Broadcast notification to all employees
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      recipientId: 'all',
      recipientRole: 'employee',
      title: `📢 Company Announcement: ${data.title}`,
      message: data.content.slice(0, 80) + '...',
      type: 'broadcast',
      createdAt: new Date().toISOString(),
      read: false,
      relatedId: newAnn.id,
    };
    setNotifications(prev => [notif, ...prev]);

    return newAnn;
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => {
      if (currentUser && (n.recipientId === currentUser.id || n.recipientId === 'all')) {
        return { ...n, read: true };
      }
      return n;
    }));
  };

  const resetToDemoData = () => {
    setAdmins(INITIAL_ADMINS);
    setEmployees(INITIAL_EMPLOYEES);
    setSalaryRecords(INITIAL_SALARY_RECORDS);
    setFileTasks(INITIAL_FILE_TASKS);
    setChats(INITIAL_CHATS);
    setAnnouncements(INITIAL_ANNOUNCEMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(INITIAL_ADMINS[0]);
    setCurrentRole('admin');
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated: !!currentUser,
        admins,
        employees,
        salaryRecords,
        fileTasks,
        chats,
        announcements,
        notifications,
        unreadNotificationCount,
        login,
        logout,
        switchUser,
        requestPasswordOtp,
        verifyOtpAndResetPassword,
        addAdmin,
        deleteAdmin,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addSalaryRecord,
        updateSalaryRecord,
        deleteSalaryRecord,
        distributeFileTask,
        updateTaskStatus,
        submitFileTask,
        deleteTask,
        sendChatMessage,
        createAnnouncement,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        resetToDemoData,
        activeOtpAlert,
        dismissOtpAlert,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
