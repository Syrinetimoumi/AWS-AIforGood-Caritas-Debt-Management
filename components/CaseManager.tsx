import React, { useState, useMemo, useEffect } from 'react';
import { FileSpreadsheet, Download, Merge, UserCircle, ArrowLeft, Loader2, Cloud, RefreshCw } from 'lucide-react';
import { DebtGroup, DebtDocument, CaseMetadata } from '../types';
import { DebtTable } from './DebtTable';
import { FileUploader } from './FileUploader';
import { DocumentViewer } from './DocumentViewer';
import { CaritasLogo } from './CaritasLogo';
import { BackendService } from '../services/backend';
import * as XLSX from 'xlsx';

interface CaseManagerProps {
  caseData: CaseMetadata;
  onBack: () => void;
}

export const CaseManager: React.FC<CaseManagerProps> = ({ caseData, onBack }) => {
  const [groups, setGroups] = useState<DebtGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [selectedForMerge, setSelectedForMerge] = useState<Set<string>>(new Set());

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
        setLoading(true);
        try {
            const data = await BackendService.getCaseDetails(caseData.id);
            setGroups(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    loadData();
  }, [caseData.id]);

  // Derived state for the split view
  const selectedDocument = useMemo(() => {
    if (!selectedDocId) return null;
    for (const group of groups) {
      const doc = group.documents.find((d) => d.document_id === selectedDocId);
      if (doc) return { doc, group };
    }
    return null;
  }, [groups, selectedDocId]);

  // Calculate Total Case Debt
  const totalCaseDebt = useMemo(() => {
    return groups.reduce((sum, group) => sum + group.total_group_debt, 0);
  }, [groups]);

  const handleFileUpload = async (newFiles: File[]) => {
    setUploading(true);
    try {
        for (const file of newFiles) {
            const newDoc = await BackendService.uploadDocument(caseData.id, file);
            
            setGroups(prev => {
                const existingUnsorted = prev.find(g => g.original_creditor === "Analyzing Document...");
                if (existingUnsorted) {
                    return prev.map(g => 
                        g.group_id === existingUnsorted.group_id 
                        ? { ...g, documents: [...g.documents, newDoc] }
                        : g
                    );
                } else {
                    return [{
                        group_id: `temp_group_${Date.now()}`,
                        original_creditor: "Analyzing Document...",
                        latest_status: "Pending",
                        total_group_debt: 0,
                        urgency_level: 'medium',
                        documents: [newDoc]
                    }, ...prev];
                }
            });
        }
    } catch (error) {
        alert("Upload failed. Please try again.");
    } finally {
        setUploading(false);
    }
  };

  const handleUpdateDocument = (groupId: string, docId: string, field: keyof DebtDocument, value: any) => {
    setGroups((prevGroups) => {
      return prevGroups.map((group) => {
        if (group.group_id !== groupId) return group;

        const updatedDocs = group.documents.map((doc) => {
          if (doc.document_id === docId) {
            return { ...doc, [field]: value };
          }
          return doc;
        });

        let newTotal = group.total_group_debt;
        if (field === 'amount_due') {
            newTotal = updatedDocs.reduce((sum, d) => d.is_latest ? sum + Number(d.amount_due || 0) : sum, 0);
        }

        return {
          ...group,
          documents: updatedDocs,
          total_group_debt: newTotal
        };
      });
    });
  };

  const handleUpdateGroup = (groupId: string, field: keyof DebtGroup, value: any) => {
    setGroups((prevGroups) => {
      return prevGroups.map((group) => {
        if (group.group_id === groupId) {
          return { ...group, [field]: value };
        }
        return group;
      });
    });
  };

  const handleDeleteDocument = async (groupId: string, docId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this document?")) return;

    try {
        await BackendService.deleteDocument(caseData.id, groupId, docId);

        setGroups(prev => {
            const updatedGroups = prev.map(g => {
                if (g.group_id !== groupId) return g;
                
                const remainingDocs = g.documents.filter(d => d.document_id !== docId);
                const newTotal = remainingDocs.reduce((sum, d) => d.is_latest ? sum + Number(d.amount_due) : sum, 0);
                
                return { ...g, documents: remainingDocs, total_group_debt: newTotal };
            });
            
            return updatedGroups.filter(g => g.documents.length > 0);
        });

        if (selectedDocId === docId) {
            setSelectedDocId(null);
        }
    } catch (e) {
        alert("Failed to delete document.");
        console.error(e);
    }
  };

  const toggleMergeSelection = (docId: string) => {
    const newSet = new Set(selectedForMerge);
    if (newSet.has(docId)) {
      newSet.delete(docId);
    } else {
      newSet.add(docId);
    }
    setSelectedForMerge(newSet);
  };

  const handleMerge = () => {
    if (selectedForMerge.size < 2) {
      alert("Please select at least two documents to merge.");
      return;
    }

    const docsToMerge: { doc: DebtDocument; fromGroupId: string }[] = [];
    
    groups.forEach(g => {
      g.documents.forEach(d => {
        if (selectedForMerge.has(d.document_id)) {
          docsToMerge.push({ doc: d, fromGroupId: g.group_id });
        }
      });
    });

    if (docsToMerge.length === 0) return;

    const targetGroupId = docsToMerge[0].fromGroupId;

    setGroups(prev => {
      const allDocsToMerge = docsToMerge.map(d => d.doc);
      
      const groupsWithDocsRemoved = prev.map(g => {
         const remainingDocs = g.documents.filter(d => !selectedForMerge.has(d.document_id));
         const newTotal = remainingDocs.reduce((sum, d) => d.is_latest ? sum + Number(d.amount_due) : sum, 0);
         return { ...g, documents: remainingDocs, total_group_debt: newTotal };
      }).filter(g => g.documents.length > 0 || g.group_id === targetGroupId);

      const finalTargetGroup = groupsWithDocsRemoved.find(g => g.group_id === targetGroupId);
      if (finalTargetGroup) {
           const uniqueDocs = allDocsToMerge.filter(d => !finalTargetGroup.documents.find(ex => ex.document_id === d.document_id));
           finalTargetGroup.documents = [...finalTargetGroup.documents, ...uniqueDocs];
           finalTargetGroup.total_group_debt = finalTargetGroup.documents.reduce((sum, d) => d.is_latest ? sum + Number(d.amount_due) : sum, 0);
      }
      
      return groupsWithDocsRemoved.filter(g => g.documents.length > 0);
    });

    setSelectedForMerge(new Set());
  };

  const handleExportExcel = () => {
    const rows: any[] = [];
    groups.forEach(g => {
      g.documents.forEach(d => {
        rows.push({
          'Group ID': g.group_id,
          'Creditor': g.original_creditor,
          'Group Status': g.latest_status,
          'Group Total': g.total_group_debt,
          'Document ID': d.document_id,
          'Filename': d.filename,
          'S3 Key': d.s3_key,
          'Type': d.document_type,
          'Date': d.document_date,
          'Amount': d.amount_due,
          'Is Latest': d.is_latest ? 'Yes' : 'No'
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Caritas Case Export");
    XLSX.writeFile(workbook, `caritas_case_${caseData.caseNumber}.xlsx`);
  };

  /**
   * Export all PDFs directly (not as ZIP)
   * Downloads each PDF file individually
   */
  const handleExportPDFs = async () => {
    if (groups.length === 0 || groups.every(g => g.documents.length === 0)) {
      alert("No documents available to export. Please upload some PDF documents first.");
      return;
    }

    const totalPDFs = groups.reduce((sum, g) => sum + g.documents.length, 0);
    
    const confirmed = window.confirm(
      `This will download ${totalPDFs} PDF file(s) individually.\n\nContinue?`
    );
    
    if (!confirmed) return;

    setExporting(true);
    
    try {
      console.log(`[CaseManager] Starting direct PDF export for case: ${caseData.id}`);
      
      let downloadCount = 0;

      for (const group of groups) {
        for (const doc of group.documents) {
          try {
            console.log(`[CaseManager] Downloading: ${doc.filename}`);
            
            const pdfBlob = await (await import('../services/localFileStorage')).localFileStorage.getFile(doc.s3_key);
            
            if (pdfBlob) {
              const creditor = group.original_creditor.replace(/[/\\?%*:|"<>]/g, '-');
              const filename = `${creditor}_${doc.filename}`;
              
              const url = URL.createObjectURL(pdfBlob);
              const link = document.createElement('a');
              link.href = url;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              
              downloadCount++;
              
              if (downloadCount < totalPDFs) {
                await new Promise(resolve => setTimeout(resolve, 500));
              }
            } else {
              console.warn(`[CaseManager] PDF not found: ${doc.s3_key}`);
            }
          } catch (error) {
            console.error(`[CaseManager] Failed to download ${doc.filename}:`, error);
          }
        }
      }
      
      console.log(`[CaseManager] Export completed: ${downloadCount}/${totalPDFs} files downloaded`);
      
      if (downloadCount > 0) {
        alert(`Successfully downloaded ${downloadCount} PDF file(s)!`);
      } else {
        alert('No PDFs were downloaded. Please upload some documents first.');
      }
      
    } catch (error) {
      console.error('[CaseManager] Export failed:', error);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
              <div className="text-center">
                  <Loader2 className="w-10 h-10 text-red-600 animate-spin mx-auto mb-4" />
                  <h2 className="text-lg font-semibold text-gray-900">Loading Case File...</h2>
                  <p className="text-sm text-gray-500">Connecting to Secure Storage</p>
              </div>
          </div>
      );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 font-inter text-slate-800">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 hover:text-gray-700 transition-colors">
             <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-shrink-0">
             <CaritasLogo />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              {caseData.clientName}
            </h1>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-medium">{caseData.caseNumber}</span>
                <span>•</span>
                <span className="flex items-center gap-1"><UserCircle className="w-3 h-3"/> Counselor: {caseData.counselorName}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleMerge}
            disabled={selectedForMerge.size < 2}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition-all ${
              selectedForMerge.size >= 2 
              ? 'bg-red-600 text-white hover:bg-red-700 shadow-red-200' 
              : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            }`}
          >
            <Merge className="w-4 h-4" />
            Merge Selected ({selectedForMerge.size})
          </button>
          <div className="h-6 w-px bg-gray-300 mx-1"></div>
          <button 
            onClick={handleExportExcel} 
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600" />
            Export Excel
          </button>
          <button 
            onClick={handleExportPDFs}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            title="Download all case documents as individual PDFs"
          >
            {exporting ? (
              <>
                <Loader2 className="w-4 h-4 text-gray-600 animate-spin" />
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 text-gray-600" />
                <span>Export PDFs</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* Left Side: Table & Upload */}
        <div className={`flex-1 flex flex-col min-w-0 bg-gray-50 overflow-y-auto border-r border-gray-200 transition-all duration-300 ${selectedDocument ? 'w-1/2' : 'w-full'}`}>
          
          <div className="p-6 space-y-8 max-w-7xl mx-auto w-full">
             {/* Upload Section */}
            <section>
               <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs">1</span>
                  Upload Client Documents
               </h2>
               <div className="relative">
                 <FileUploader onFilesSelected={handleFileUpload} />
                 {uploading && (
                     <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl border border-gray-200">
                         <div className="flex flex-col items-center gap-3">
                             <Cloud className="w-8 h-8 text-red-600 animate-bounce" />
                             <p className="text-sm font-medium text-gray-700">Uploading to S3 Bucket...</p>
                         </div>
                     </div>
                 )}
               </div>
            </section>

            {/* Table Section */}
            <section>
              <div className="flex items-end justify-between mb-3">
                  <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs">2</span>
                      Verify & Organize Debts
                  </h2>
                  
                  {/* Total Sum Display */}
                  <div className="bg-white border border-gray-200 px-4 py-2 rounded-lg shadow-sm flex items-center gap-3">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Outstanding</span>
                      <span className="text-lg font-bold text-gray-900">
                          €{totalCaseDebt.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                  </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden ring-1 ring-black/5">
                <DebtTable 
                  groups={groups} 
                  selectedDocId={selectedDocId}
                  onSelectDoc={setSelectedDocId}
                  onUpdateDoc={handleUpdateDocument}
                  onUpdateGroup={handleUpdateGroup}
                  selectedForMerge={selectedForMerge}
                  onToggleMerge={toggleMergeSelection}
                  onDeleteDoc={handleDeleteDocument}
                />
              </div>
            </section>
          </div>
        </div>

        {/* Right Side: Document Viewer */}
        {selectedDocument && (
          <div className="w-[50%] bg-gray-100 border-l border-gray-200 flex flex-col h-full shadow-2xl z-30">
            <div className="px-4 py-3 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm">
              <div>
                <div className="flex items-center gap-2">
                    <span className="bg-red-100 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide">Source</span>
                    <h3 className="font-semibold text-gray-900 truncate max-w-[250px] text-sm">{selectedDocument.doc.filename}</h3>
                </div>
                <p className="text-xs text-gray-500 mt-0.5 ml-14">S3 Key: {selectedDocument.doc.s3_key}</p>
              </div>
              <button onClick={() => setSelectedDocId(null)} className="p-1.5 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-600 transition-colors">
                <span className="sr-only">Close</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-hidden bg-slate-800 relative">
               <DocumentViewer filename={selectedDocument.doc.filename} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};