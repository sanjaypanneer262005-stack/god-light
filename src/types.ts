export type UserRole = 'admin' | 'employee';

export interface AdminUser {
  id: string;
  adminId: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  password?: string;
  phone?: string;
  createdAt: string;
}

export interface EmployeeUser {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  specialisedAt: string;
  department: string;
  password?: string;
  avatar?: string;
  dob?: string;
  phone?: string;
  address?: string;
  joiningDate?: string;
  roleTitle?: string;
  resumeUrl?: string;
  resumeFileName?: string;
  emergencyContact?: string;
  notes?: string;
  status: 'active' | 'on_leave' | 'inactive';
  baseSalary?: number;
  createdAt: string;
}

export interface SalaryRecord {
  id: string;
  employeeId: string;
  month: string; // e.g. "August 2026"
  year: number;
  totalSalary: number;
  noOfPenalties: number;
  penaltyRate?: number;
  amountReduced: number;
  salaryGiven: number; // totalSalary - amountReduced
  paidDate?: string;
  status: 'paid' | 'pending' | 'processing';
  notes?: string;
  updatedAt: string;
}

export type TaskStatus = 'waiting' | 'in_progress' | 'submitted';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface FileTask {
  id: string;
  fileId: string; // Unique human-readable code e.g. "DOC-9042"
  title: string;
  description: string;
  assignedToEmployeeId: string;
  assignedByAdminId: string;
  assignedByName?: string;
  assignedAt: string; // ISO string
  deadline: string; // ISO or date string
  status: TaskStatus;
  priority: TaskPriority;
  
  // Original file from admin
  originalFileName?: string;
  originalFileSize?: string;
  originalFileUrl?: string;
  originalFileType?: string;
  
  // Submission from employee
  submittedAt?: string; // ISO string
  submittedFileName?: string;
  submittedFileSize?: string;
  submittedFileUrl?: string;
  employeeNotes?: string;
  
  adminFeedback?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  receiverId: string; // employeeId or 'admin'
  receiverName?: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  attachmentName?: string;
  attachmentUrl?: string;
}

export interface BroadcastAnnouncement {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  priority: 'general' | 'important' | 'urgent';
  createdAt: string;
  pinned?: boolean;
}

export interface NotificationItem {
  id: string;
  recipientId: string; // userId or 'all'
  recipientRole?: UserRole;
  title: string;
  message: string;
  type: 'file_assigned' | 'file_submitted' | 'broadcast' | 'salary_updated' | 'chat_message';
  createdAt: string;
  read: boolean;
  relatedId?: string;
}

export interface AuthState {
  user: (AdminUser | EmployeeUser) | null;
  role: UserRole | null;
  isAuthenticated: boolean;
}
