import React, { useState } from 'react';
import { ChevronDown, ChevronRight, FileText, LayoutList, Trash2 } from 'lucide-react';
import { DebtGroup, DebtDocument } from '../types';

interface DebtTableProps {
  groups: DebtGroup[];
  selectedDocId: string | null;
  onSelectDoc: (id: string) => void;
  onUpdateDoc: (groupId: string, docId: string, field: keyof DebtDocument, value: any) => void;
  onUpdateGroup: (groupId: string, field: keyof DebtGroup, value: any) => void;
  selectedForMerge: Set<string>;
  onToggleMerge: (docId: string) => void;
  onDeleteDoc: (groupId: string, docId: string) => void;
}

export const DebtTable: React.FC<DebtTableProps> = ({ 
  groups, 
  selectedDocId, 
  onSelectDoc,
  onUpdateDoc,
  onUpdateGroup,
  selectedForMerge,
  onToggleMerge,
  onDeleteDoc
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(groups.map(g => g.group_id)));

  const toggleGroup = (groupId: string) => {
    const newSet = new Set(expandedGroups);
    if (newSet.has(groupId)) {
      newSet.delete(groupId);
    } else {
      newSet.add(groupId);
    }
    setExpandedGroups(newSet);
  };

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-800 bg-red-100 border-red-200 font-bold';
      case 'medium': return 'text-amber-800 bg-amber-50 border-amber-200 font-semibold';
      case 'low': return 'text-emerald-800 bg-emerald-50 border-emerald-200';
      default: return 'text-gray-700 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="text-xs text-gray-500 uppercase bg-gray-50/80 border-b backdrop-blur-sm sticky top-0 z-10">
          <tr>
            <th className="px-4 py-3 w-8 text-center">#</th>
            <th className="px-4 py-3 w-12 text-center">Merge</th>
            <th className="px-4 py-3">Creditor / Source File</th>
            <th className="px-4 py-3">Document Date</th>
            <th className="px-4 py-3 text-right">Debt Amount</th>
            <th className="px-4 py-3">Legal Status</th>
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3 w-10"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {groups.map((group) => {
            const isExpanded = expandedGroups.has(group.group_id);
            
            return (
              <React.Fragment key={group.group_id}>
                {/* Group Header Row */}
                <tr className={`transition-colors group ${isExpanded ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'}`}>
                  <td className="px-4 py-3 text-center cursor-pointer" onClick={() => toggleGroup(group.group_id)}>
                    <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                         {isExpanded ? <ChevronDown className="w-4 h-4 text-gray-500" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                    </button>
                  </td>
                  <td className="px-4 py-3"></td>
                  <td className="px-4 py-3 font-medium text-gray-900 relative">
                    <div className="flex items-center gap-3">
                        <div className="bg-white border border-gray-200 p-1.5 rounded shadow-sm">
                            <LayoutList className="w-4 h-4 text-red-600" />
                        </div>
                        <input 
                            type="text"
                            className="bg-transparent border-b border-transparent hover:border-gray-300 focus:border-red-500 focus:outline-none text-gray-900 font-semibold text-base w-full transition-colors placeholder-gray-400"
                            value={group.original_creditor}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => onUpdateGroup(group.group_id, 'original_creditor', e.target.value)}
                            placeholder="Unknown Creditor"
                        />
                        <span className="px-2 py-0.5 rounded-full bg-gray-200 text-gray-600 text-[10px] font-medium border border-gray-300 whitespace-nowrap">
                            {group.documents.length}
                        </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">-</td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900 text-base">
                    €{group.total_group_debt.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3">
                     <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                         group.latest_status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-gray-100 text-gray-600 border-gray-200'
                     }`}>
                         {group.latest_status}
                     </span>
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <select
                        value={group.urgency_level}
                        onChange={(e) => onUpdateGroup(group.group_id, 'urgency_level', e.target.value)}
                        className={`appearance-none pl-3 pr-8 py-1 rounded-md text-[10px] tracking-wider border cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-shadow uppercase ${getUrgencyColor(group.urgency_level)}`}
                        style={{
                            backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`,
                            backgroundRepeat: "no-repeat",
                            backgroundPosition: "right 0.3rem center",
                            backgroundSize: "1em"
                        }}
                    >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium</option>
                        <option value="high">Action Required</option>
                    </select>
                  </td>
                  <td className="px-4 py-3"></td>
                </tr>

                {/* Document Rows (Nested) */}
                {isExpanded && group.documents.map((doc, idx) => {
                   const isSelected = selectedDocId === doc.document_id;
                   const isMergeSelected = selectedForMerge.has(doc.document_id);
                   const isLast = idx === group.documents.length - 1;

                   return (
                    <tr 
                        key={doc.document_id} 
                        className={`
                            transition-all relative group/doc
                            ${isSelected ? 'bg-red-50/60' : 'bg-white hover:bg-gray-50'}
                        `}
                        onClick={() => onSelectDoc(doc.document_id)}
                    >
                        {/* Indentation Guide Line */}
                        <td className="px-4 py-2 relative">
                             <div className="absolute right-0 top-0 bottom-0 w-px bg-gray-200 h-full transform translate-x-[-50%]"></div>
                             {isLast && <div className="absolute right-0 bottom-0 w-px bg-white h-1/2 transform translate-x-[-50%]"></div>}
                             <div className="absolute right-0 top-1/2 w-3 h-px bg-gray-200 transform translate-x-[-50%]"></div>
                        </td>
                        <td className="px-4 py-2 text-center relative z-10">
                            <input 
                                type="checkbox" 
                                checked={isMergeSelected}
                                onChange={(e) => {
                                    e.stopPropagation();
                                    onToggleMerge(doc.document_id);
                                }}
                                className="w-4 h-4 text-red-600 rounded border-gray-300 focus:ring-red-500 cursor-pointer"
                            />
                        </td>
                        <td className="px-4 py-2 pl-6">
                            <div className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${isSelected ? 'bg-white shadow-sm border border-red-100' : ''}`}>
                                <div className={`p-1.5 rounded ${isSelected ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-400'}`}>
                                    <FileText className="w-4 h-4" />
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-gray-900 font-medium text-sm truncate">{doc.sender_name}</span>
                                    <span className="text-gray-400 text-xs truncate max-w-[180px]" title={doc.filename}>{doc.filename}</span>
                                </div>
                                <span className="ml-auto text-[10px] uppercase tracking-wider text-gray-400 bg-gray-50 px-1.5 rounded border border-gray-100">
                                    {doc.document_type}
                                </span>
                            </div>
                        </td>
                        <td className="px-4 py-2">
                             <input 
                                type="date"
                                className="bg-transparent border-b border-transparent hover:border-gray-300 focus:border-red-500 focus:outline-none text-sm text-gray-600 w-32 py-1"
                                value={doc.document_date}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => onUpdateDoc(group.group_id, doc.document_id, 'document_date', e.target.value)}
                             />
                        </td>
                        <td className="px-4 py-2 text-right">
                            <div className="flex items-center justify-end gap-1">
                                <span className="text-gray-400 text-xs pt-1">€</span>
                                <input 
                                    type="number"
                                    step="0.01"
                                    className={`bg-transparent border-b border-transparent hover:border-gray-300 focus:border-red-500 focus:outline-none text-sm w-20 text-right font-mono py-1 ${doc.is_latest ? 'text-gray-900 font-medium' : 'text-gray-400'}`}
                                    value={doc.amount_due}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => onUpdateDoc(group.group_id, doc.document_id, 'amount_due', e.target.value)}
                                />
                            </div>
                        </td>
                        <td className="px-4 py-2">
                            <span className={`text-xs px-2 py-0.5 rounded ${doc.status === 'Active' ? 'text-emerald-700 bg-emerald-50' : 'text-gray-400 decoration-slate-400 line-through'}`}>
                                {doc.status}
                            </span>
                        </td>
                        <td className="px-4 py-2"></td>
                        {/* Delete Button Column */}
                        <td className="px-4 py-2 text-center">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteDoc(group.group_id, doc.document_id);
                                }}
                                className="p-1.5 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded transition-colors opacity-0 group-hover/doc:opacity-100 focus:opacity-100"
                                title="Delete Document"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </td>
                    </tr>
                   );
                })}
              </React.Fragment>
            );
          })}
          
          {groups.length === 0 && (
              <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-400">
                          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                              <FileText className="w-6 h-6 text-gray-300" />
                          </div>
                          <p className="text-sm font-medium text-gray-900">No documents processed</p>
                          <p className="text-xs mt-1">Upload PDF scans to begin the counseling case.</p>
                      </div>
                  </td>
              </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};