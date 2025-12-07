import React, { useState, useEffect, useMemo } from 'react';
import { COLUMNS, Candidate, Status, ToastMessage } from './types';
import { Icons } from './components/Icons';
import { CandidateModal } from './components/Modal';
import { saveToStorage, getFromStorage, generateId } from './utils';

// --- Components ---

const ToastContainer = ({ toasts, removeToast }: { toasts: ToastMessage[]; removeToast: (id: string) => void }) => {
  return (
    <div className="fixed bottom-4 left-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => removeToast(toast.id)}
          className={`flex items-center px-4 py-3 rounded-lg shadow-lg cursor-pointer transform transition-all hover:scale-105 ${
            toast.type === 'success' ? 'bg-green-600 text-white' :
            toast.type === 'error' ? 'bg-red-600 text-white' : 'bg-gray-800 text-white'
          }`}
        >
          <span className="text-sm font-medium">{toast.message}</span>
        </div>
      ))}
    </div>
  );
};

// --- Main App ---
const App: React.FC = () => {
  // State
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCandidate, setEditingCandidate] = useState<Candidate | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // --- Effects ---
  useEffect(() => {
    // Initial dummy data matching the Egyptian screenshot vibes
    const savedCandidates = getFromStorage<Candidate[]>('candidates', [
      { id: '1', name: 'ليلى حسن', role: 'مصمم جرافيك', experience: 'خبرة 3 سنوات', email: 'laila@ex.com', phone: '0100', status: 'applied', priority: 'medium', score: 85, createdAt: Date.now() },
      { id: '2', name: 'كريم عادل', role: 'مسوق رقمي', experience: 'خبرة 3 سنوات', email: 'karim@ex.com', phone: '0101', status: 'applied', priority: 'normal', score: 78, createdAt: Date.now() - 10000 },
      { id: '3', name: 'ياسر كمال', role: 'مهندس برمجيات', experience: 'خبرة 3 سنوات', email: 'yasser@ex.com', phone: '0102', status: 'interview', priority: 'urgent', score: 92, createdAt: Date.now() - 20000 },
      { id: '4', name: 'نادية محمود', role: 'محاسب', experience: 'خبرة 3 سنوات', email: 'nadia@ex.com', phone: '0103', status: 'offer', priority: 'normal', score: 88, createdAt: Date.now() - 30000 },
    ]);
    setCandidates(savedCandidates);
  }, []);

  useEffect(() => {
    saveToStorage('candidates', candidates);
  }, [candidates]);

  // --- Helpers ---
  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleAddCandidate = (candidate: Candidate) => {
    if (editingCandidate) {
      setCandidates(prev => prev.map(c => c.id === candidate.id ? candidate : c));
      addToast('تم تحديث البيانات يا هندسة', 'success');
    } else {
      const newCandidate = { ...candidate, id: generateId() };
      setCandidates(prev => [newCandidate, ...prev]);
      addToast('تمت إضافة المرشح بنجاح', 'success');
    }
    setEditingCandidate(null);
  };

  const handleDeleteCandidate = (id: string) => {
    setCandidates(prev => prev.filter(c => c.id !== id));
    addToast('تم حذف المرشح', 'error');
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('candidateId', id);
  };

  const handleDrop = (e: React.DragEvent, status: Status) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('candidateId');
    const candidate = candidates.find(c => c.id === id);
    if (candidate && candidate.status !== status) {
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const advanceStage = (candidate: Candidate) => {
    const flow: Status[] = ['applied', 'interview', 'offer']; // Defines logic flow, rejected is separate
    const currentIdx = flow.indexOf(candidate.status);
    if (currentIdx !== -1 && currentIdx < flow.length - 1) {
      const nextStatus = flow[currentIdx + 1];
      setCandidates(prev => prev.map(c => c.id === candidate.id ? { ...c, status: nextStatus } : c));
      addToast('تم نقل المرشح للمرحلة التالية', 'success');
    }
  };

  // --- Render ---
  const filteredCandidates = candidates.filter(c => 
    c.name.includes(searchQuery) || c.role.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-right" dir="rtl">
      {/* Top Bar matching Image 1 */}
      <div className="bg-white px-6 py-4 border-b border-gray-100 mb-8 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Left Controls: Search & Add */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => { setEditingCandidate(null); setIsModalOpen(true); }}
              className="bg-primary-600 text-white px-5 py-2.5 rounded-lg hover:bg-primary-700 shadow-md flex items-center gap-2 font-bold transition-transform active:scale-95"
            >
              <Icons.Plus size={20} />
              <span>مرشح جديد</span>
            </button>
            
            <button className="p-2.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors">
              <Icons.Filter size={20} />
            </button>

            <div className="relative flex-1 md:w-80">
              <Icons.Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="بحث عن مرشح..."
                className="w-full pl-4 pr-10 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-100 focus:border-primary-500 outline-none transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Right Controls: Title & View */}
          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            <div className="flex bg-primary-50 p-1 rounded-lg">
               <button className="p-1.5 rounded bg-white shadow-sm text-primary-600">
                 <Icons.Grip size={18} />
               </button>
               {/* List view placeholder */}
               <button className="p-1.5 rounded text-gray-400 hover:text-primary-600">
                 <Icons.More size={18} className="rotate-90" />
               </button>
            </div>
            <div className="text-right">
              <h1 className="text-xl font-bold text-gray-800">التوظيف</h1>
            </div>
          </div>

        </div>
      </div>

      {/* Kanban Board */}
      <div className="max-w-[1600px] mx-auto px-6 overflow-x-auto pb-8">
        <div className="flex gap-6 min-w-[1200px]">
          {COLUMNS.slice(0).reverse().map((col) => { // Reverse to match RTL: Applied (Right) -> Rejected (Left)
             const colCandidates = filteredCandidates.filter(c => c.status === col.id);
             return (
              <div 
                key={col.id} 
                className="flex-1 min-w-[300px]"
                onDrop={(e) => handleDrop(e, col.id)}
                onDragOver={handleDragOver}
              >
                {/* Column Header */}
                <div className={`flex justify-between items-center mb-4 p-2 rounded-lg ${col.bg}`}>
                  <div className="flex items-center gap-2">
                     <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${col.badgeColor}`}>
                        {colCandidates.length}
                     </span>
                     <h3 className="font-bold text-gray-700">{col.title}</h3>
                  </div>
                </div>

                {/* Cards Container */}
                <div className="flex flex-col gap-4 min-h-[500px]">
                  {colCandidates.map((candidate) => (
                    <div
                      key={candidate.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, candidate.id)}
                      className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-all group relative"
                    >
                      {/* Top Row: Menu & Info */}
                      <div className="flex justify-between items-start mb-4">
                        <button 
                          className="text-gray-300 hover:text-gray-600 p-1"
                          onClick={() => { setEditingCandidate(candidate); setIsModalOpen(true); }}
                        >
                          <Icons.More size={20} />
                        </button>
                        <div className="text-right">
                          <h4 className="font-bold text-gray-900 text-base">{candidate.name}</h4>
                          <p className="text-primary-600 text-sm font-medium mt-0.5">{candidate.role}</p>
                        </div>
                      </div>

                      {/* Middle Row: Meta Data */}
                      <div className="flex flex-col gap-2 mb-6">
                        <div className="flex items-center justify-end gap-2 text-gray-500 text-xs">
                          <span dir="rtl">{candidate.experience}</span>
                          <Icons.Briefcase size={14} />
                        </div>
                        <div className="flex items-center justify-end gap-2 text-gray-400 text-xs">
                           <span dir="ltr" className="font-sans">{new Date(candidate.createdAt).toISOString().split('T')[0]}</span>
                           <Icons.Calendar size={14} />
                        </div>
                      </div>

                      {/* Bottom Row: Action & Score */}
                      <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                        {col.id !== 'offer' && col.id !== 'rejected' ? (
                          <button 
                            onClick={(e) => { e.stopPropagation(); advanceStage(candidate); }}
                            className="bg-primary-50 text-primary-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-primary-100 transition-colors"
                          >
                            نقل للمرحلة التالية
                          </button>
                        ) : <span></span>}

                        <div className="flex items-center gap-1 text-yellow-500 font-bold text-sm">
                          <span>{candidate.score}</span>
                          <Icons.Star size={14} fill="currentColor" />
                        </div>
                      </div>
                    </div>
                  ))}
                  {colCandidates.length === 0 && (
                     <div className="h-32 border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                        مفيش مرشحين هنا
                     </div>
                  )}
                </div>
              </div>
             );
          })}
        </div>
      </div>

      <CandidateModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingCandidate(null); }}
        onSave={handleAddCandidate}
        onDelete={handleDeleteCandidate}
        initialData={editingCandidate}
      />
      
      <ToastContainer toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
    </div>
  );
};

export default App;
