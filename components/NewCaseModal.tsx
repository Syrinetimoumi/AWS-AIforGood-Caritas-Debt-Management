import React, { useState } from 'react';
import { X, UserPlus, Briefcase, Calendar } from 'lucide-react';

interface NewCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { firstName: string; lastName: string; caseId: string; counselor: string }) => void;
}

export const NewCaseModal: React.FC<NewCaseModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [counselor, setCounselor] = useState('Maria S.'); // Default for demo
  const [caseId] = useState(`CASE-${Math.floor(1000 + Math.random() * 9000)}-24`);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (firstName && lastName) {
      onSubmit({ firstName, lastName, caseId, counselor });
      // Reset
      setFirstName('');
      setLastName('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
        <div className="bg-red-600 px-6 py-4 flex justify-between items-center">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-red-100" />
            Start New Counseling Case
          </h2>
          <button onClick={onClose} className="text-red-100 hover:text-white hover:bg-red-700 p-1 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          <div className="space-y-4">
             <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">First Name</label>
                    <input 
                        type="text" 
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                        placeholder="e.g. John"
                    />
                </div>
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Last Name</label>
                    <input 
                        type="text" 
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all"
                        placeholder="e.g. Doe"
                    />
                </div>
             </div>

             <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Assigned Counselor</label>
                <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                        type="text" 
                        value={counselor}
                        onChange={(e) => setCounselor(e.target.value)}
                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 bg-gray-50"
                    />
                </div>
             </div>

             <div className="bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300 flex items-center justify-between">
                <span className="text-sm text-gray-500">Generated Case ID:</span>
                <span className="font-mono font-bold text-gray-800 bg-white px-2 py-1 rounded border border-gray-200 text-sm">{caseId}</span>
             </div>
          </div>

          <div className="pt-2">
            <button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 rounded-lg shadow-lg shadow-red-200 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
                <span>Create Case File</span>
                <UserPlus className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};