export type Status = 'applied' | 'interview' | 'offer' | 'rejected';

export type Priority = 'urgent' | 'medium' | 'normal';

export interface Candidate {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  status: Status;
  priority: Priority;
  score: number;
  experience: string; // Added experience field
  interviewDate?: string;
  notes?: string;
  createdAt: number;
}

export const COLUMNS: { id: Status; title: string; color: string; badgeColor: string; bg: string }[] = [
  { 
    id: 'rejected', 
    title: 'مرفوض', 
    color: 'border-red-500',
    badgeColor: 'text-red-600 bg-red-100',
    bg: 'bg-red-50'
  },
  { 
    id: 'offer', 
    title: 'العروض الوظيفية', 
    color: 'border-green-500',
    badgeColor: 'text-green-600 bg-green-100',
    bg: 'bg-green-50'
  },
  { 
    id: 'interview', 
    title: 'المقابلات', 
    color: 'border-blue-500',
    badgeColor: 'text-blue-600 bg-blue-100',
    bg: 'bg-blue-50'
  },
  { 
    id: 'applied', 
    title: 'فرز السير الذاتية', 
    color: 'border-gray-400',
    badgeColor: 'text-gray-600 bg-gray-100',
    bg: 'bg-gray-50'
  },
];

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
