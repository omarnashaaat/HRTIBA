import { Candidate } from './types';

export const saveToStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Failed to save to local storage", e);
  }
};

export const getFromStorage = <T,>(key: string, initialValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : initialValue;
  } catch (e) {
    return initialValue;
  }
};

export const exportToCSV = (candidates: Candidate[]) => {
  // Add BOM for Excel Arabic support
  const BOM = "\uFEFF";
  const headers = ['الاسم', 'المسمى الوظيفي', 'الخبرة', 'الحالة', 'التقييم', 'الهاتف', 'البريد الإلكتروني', 'التاريخ'];
  
  const rows = candidates.map(c => [
    c.name,
    c.role,
    c.experience,
    c.status,
    `${c.score}%`,
    c.phone,
    c.email,
    new Date(c.createdAt).toLocaleDateString('ar-EG')
  ]);

  const csvContent = 
    BOM + 
    [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `candidates_export_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
};

export const generateId = () => Math.random().toString(36).substr(2, 9);
