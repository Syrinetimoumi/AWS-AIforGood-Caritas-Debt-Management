import React, { useState, useEffect } from 'react';
import { Plus, Search, Users, FolderOpen, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { CaritasLogo } from './CaritasLogo';
import { NewCaseModal } from './NewCaseModal';
import { CaseMetadata } from '../types';
import { BackendService } from '../services/backend';

interface DashboardProps {
  onSelectCase: (caseData: CaseMetadata) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectCase }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cases, setCases] = useState<CaseMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    setLoading(true);
    try {
        const data = await BackendService.getCases();
        setCases(data);
    } catch (error) {
        console.error("Failed to load cases", error);
    } finally {
        setLoading(false);
    }
  };

  const handleCreateCase = async (data: { firstName: string; lastName: string; caseId: string; counselor: string }) => {
    try {
        // Call backend to create
        const newCase = await BackendService.createCase(data.counselor, data.firstName, data.lastName, data.caseId);
        setIsModalOpen(false);
        // Add to local list immediately or reload
        setCases(prev => [newCase, ...prev]);
        // Optionally auto-select:
        // onSelectCase(newCase);
    } catch (e) {
        alert("Failed to create case");
    }
  };

  const filteredCases = cases.filter(c => 
    c.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.caseNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 font-inter flex flex-col">
       {/* Top Navigation */}
       <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
                <CaritasLogo className="w-9 h-9" />
                <h1 className="text-xl font-bold text-gray-900">
                    <span className="text-red-600">Caritas</span> Debt Counseling
                </h1>
            </div>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    Maria S. (Counselor)
                </div>
            </div>
        </div>
       </header>

       <main className="flex-1 max-w-6xl mx-auto w-full p-6 md:p-10 space-y-8">
          {/* Welcome Section */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
             <div>
                <h2 className="text-2xl font-bold text-gray-900">Case Dashboard</h2>
                <p className="text-gray-500 mt-1">Manage your active debt counseling cases and start new intakes.</p>
             </div>
             <button 
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-5 py-3 rounded-xl font-semibold shadow-lg shadow-red-200 transition-all active:scale-95"
             >
                <Plus className="w-5 h-5" />
                Create New Case
             </button>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
             <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <FolderOpen className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-2xl font-bold text-gray-900">{cases.length}</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Active Cases</p>
                </div>
             </div>
             <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                    <Clock className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-2xl font-bold text-gray-900">{cases.filter(c => c.status === 'Pending').length}</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Pending Review</p>
                </div>
             </div>
             <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center gap-4">
                <div className="p-3 bg-red-50 text-red-600 rounded-lg">
                    <Users className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-2xl font-bold text-gray-900">{cases.filter(c => c.status === 'New').length}</p>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">New</p>
                </div>
             </div>
          </div>

          {/* Search & List */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
             <div className="p-4 border-b border-gray-200 flex items-center gap-3 bg-gray-50/50">
                <Search className="w-5 h-5 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="Search clients by name or case ID..." 
                    className="bg-transparent border-none focus:ring-0 w-full text-sm text-gray-700 placeholder-gray-400"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
             
             <div className="divide-y divide-gray-100 flex-1">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 text-gray-400 gap-3">
                        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
                        <p className="text-sm">Loading cases from database...</p>
                    </div>
                ) : (
                    <>
                        {filteredCases.map(c => (
                            <div 
                                key={c.id} 
                                onClick={() => onSelectCase(c)}
                                className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group flex items-center justify-between"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm group-hover:bg-white group-hover:shadow-sm group-hover:text-red-600 transition-all">
                                        {c.clientName.charAt(0)}
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 group-hover:text-red-600 transition-colors">{c.clientName}</h3>
                                        <p className="text-xs text-gray-500">{c.caseNumber} • Created {c.createdAt}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                     <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                                        c.status === 'Active' ? 'bg-green-50 text-green-700 border-green-100' :
                                        c.status === 'Pending' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                        'bg-gray-100 text-gray-600 border-gray-200'
                                     }`}>
                                        {c.status}
                                     </span>
                                     <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500" />
                                </div>
                            </div>
                        ))}
                        {filteredCases.length === 0 && (
                            <div className="p-10 text-center text-gray-500">
                                No cases found matching "{searchTerm}"
                            </div>
                        )}
                    </>
                )}
             </div>
          </div>
       </main>

       <NewCaseModal 
         isOpen={isModalOpen} 
         onClose={() => setIsModalOpen(false)} 
         onSubmit={handleCreateCase} 
       />
    </div>
  );
};
