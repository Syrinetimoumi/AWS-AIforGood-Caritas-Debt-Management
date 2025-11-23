import { CaseMetadata, DebtGroup, DebtDocument } from '../types';
import { CONFIG } from '../config';
import { MOCK_DATA } from '../constants';
import { localFileStorage } from './localFileStorage';

/**
 * MOCK STORE (In-Memory Database Simulation)
 */
let MOCK_CASES_STORE: CaseMetadata[] = [
    { id: 'c1', caseNumber: 'CASE-8823-XA', clientName: 'Markus Schmidt', counselorName: 'Maria S.', status: 'Active', createdAt: '2024-01-15', updatedAt: '2024-01-20' },
    { id: 'c2', caseNumber: 'CASE-9912-BB', clientName: 'Lena Weber', counselorName: 'Maria S.', status: 'Pending', createdAt: '2024-02-01', updatedAt: '2024-02-01' },
    { id: 'c3', caseNumber: 'CASE-7721-CV', clientName: 'Klaus Müller', counselorName: 'Thomas R.', status: 'Closed', createdAt: '2023-11-10', updatedAt: '2023-12-05' },
];

let MOCK_DOCUMENTS_STORE: Record<string, DebtGroup[]> = {
    'c1': MOCK_DATA,
    'c2': [],
    'c3': []
};

export const BackendService = {
    
    /**
     * HYBRID MODE: Always use mock for dashboard (even when USE_MOCK_BACKEND is false)
     * This allows testing AWS export without building all Lambda functions
     */
    getCases: async (): Promise<CaseMetadata[]> => {
        // Always return mock cases for dashboard
        return new Promise((resolve) => {
            setTimeout(() => resolve([...MOCK_CASES_STORE]), 600);
        });
    },

    /**
     * HYBRID MODE: Always use mock for creating cases
     */
    createCase: async (counselorName: string, clientFirstName: string, clientLastName: string, caseNumber: string): Promise<CaseMetadata> => {
        const newCase: CaseMetadata = {
            id: `c_${Date.now()}`,
            caseNumber,
            clientName: `${clientFirstName} ${clientLastName}`,
            counselorName,
            status: 'New',
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0]
        };

        // Always use mock for case creation
        return new Promise((resolve) => {
            setTimeout(() => {
                MOCK_CASES_STORE.unshift(newCase);
                MOCK_DOCUMENTS_STORE[newCase.id] = [];
                resolve(newCase);
            }, 800);
        });
    },

    /**
     * HYBRID MODE: Use mock for case details OR fetch from AWS DynamoDB
     */
    getCaseDetails: async (caseId: string): Promise<DebtGroup[]> => {
        // For testing AWS export, we need to check if there's AWS data
        const forceAWS = (CONFIG as any).USE_AWS_EXPORT && !CONFIG.USE_MOCK_BACKEND;
        
        if (forceAWS) {
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/documents`);
                if (!response.ok) throw new Error('Failed to fetch case details from AWS');
                return response.json();
            } catch (error) {
                console.warn('[Backend] Failed to fetch from AWS, falling back to mock:', error);
                // Fall back to mock data
                return new Promise((resolve) => {
                    setTimeout(() => {
                        const data = MOCK_DOCUMENTS_STORE[caseId] || [];
                        resolve(JSON.parse(JSON.stringify(data)));
                    }, 1000);
                });
            }
        }
        
        // Use mock data
        return new Promise((resolve) => {
            setTimeout(() => {
                const data = MOCK_DOCUMENTS_STORE[caseId] || [];
                resolve(JSON.parse(JSON.stringify(data)));
            }, 1000);
        });
    },

    /**
     * Upload document - uses local storage in mock mode
     */
    uploadDocument: async (caseId: string, file: File): Promise<DebtDocument> => {
        console.log(`[Backend] Starting upload for ${file.name} to case ${caseId}`);

        const s3Key = `cases/${caseId}/documents/${Date.now()}_${file.name}`;

        if (!CONFIG.USE_MOCK_BACKEND) {
            // REAL AWS UPLOAD
            try {
                console.log('[Backend] Getting presigned URL...');
                const presignedResponse = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/upload-url`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        filename: file.name,
                        contentType: file.type
                    })
                });
                
                if (!presignedResponse.ok) {
                    throw new Error('Failed to get upload URL');
                }
                
                const { uploadUrl, key } = await presignedResponse.json();
                console.log('[Backend] Got presigned URL, uploading to S3...');
                
                const uploadResponse = await fetch(uploadUrl, { 
                    method: 'PUT', 
                    body: file, 
                    headers: { 'Content-Type': file.type }
                });
                
                if (!uploadResponse.ok) {
                    throw new Error('Failed to upload to S3');
                }
                
                console.log('[Backend] File uploaded to S3, saving metadata...');
                
                const metadataResponse = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/documents`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        s3_key: key,
                        filename: file.name
                    })
                });
                
                if (!metadataResponse.ok) {
                    throw new Error('Failed to save metadata');
                }
                
                const { document_id } = await metadataResponse.json();
                console.log('[Backend] Upload complete!');
                
                return {
                    document_id,
                    filename: file.name,
                    s3_key: key,
                    sender_name: "Processing...",
                    document_date: new Date().toISOString().split('T')[0],
                    document_type: "Unknown",
                    amount_due: 0,
                    status: "Active",
                    is_latest: true,
                    extraction_status: 'processing'
                };
                
            } catch (error) {
                console.error('[Backend] Upload failed:', error);
                throw error;
            }
        } else {
            // MOCK MODE: Store file locally in IndexedDB
            await localFileStorage.saveFile(s3Key, file);
            await new Promise(r => setTimeout(r, 1500));
            
            const newDoc: DebtDocument = {
                document_id: `doc_${Date.now()}`,
                filename: file.name,
                s3_key: s3Key,
                sender_name: "Processing...",
                document_date: new Date().toISOString().split('T')[0],
                document_type: "Unknown",
                amount_due: 0,
                status: "Active",
                is_latest: true,
                extraction_status: 'processing'
            };

            let store = MOCK_DOCUMENTS_STORE[caseId];
            if (!store) { MOCK_DOCUMENTS_STORE[caseId] = []; store = MOCK_DOCUMENTS_STORE[caseId]; }
            
            const unsortedGroup = store.find(g => g.group_id === 'unsorted');
            if (unsortedGroup) {
                unsortedGroup.documents.push(newDoc);
            } else {
                store.unshift({
                    group_id: `temp_group_${Date.now()}`,
                    original_creditor: "Analyzing Document...",
                    latest_status: "Pending",
                    total_group_debt: 0,
                    urgency_level: 'medium',
                    documents: [newDoc]
                });
            }
            
            return newDoc;
        }
    },

    deleteDocument: async (caseId: string, groupId: string, docId: string): Promise<void> => {
        if (CONFIG.USE_MOCK_BACKEND) {
            return new Promise((resolve) => {
                setTimeout(() => {
                     const groups = MOCK_DOCUMENTS_STORE[caseId];
                     if (groups) {
                         const groupIdx = groups.findIndex(g => g.group_id === groupId);
                         if (groupIdx > -1) {
                             groups[groupIdx].documents = groups[groupIdx].documents.filter(d => d.document_id !== docId);
                             groups[groupIdx].total_group_debt = groups[groupIdx].documents.reduce((s, d) => d.is_latest ? s + d.amount_due : s, 0);
                             if (groups[groupIdx].documents.length === 0) {
                                 groups.splice(groupIdx, 1);
                             }
                         }
                     }
                     resolve();
                }, 300);
            });
        }
        
        const response = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/documents/${docId}`, {
            method: 'DELETE'
        });
        if (!response.ok) throw new Error('Failed to delete document');
    },

    /**
     * EXPORT PDFs - HYBRID MODE
     * Use AWS Lambda when USE_AWS_EXPORT is true
     * Use local storage when in full mock mode
     */
    exportCasePDFs: async (caseId: string): Promise<Blob> => {
        // Check if we should force AWS export
        const useAWSExport = (CONFIG as any).USE_AWS_EXPORT === true;
        
        if (useAWSExport && CONFIG.API_BASE_URL.includes('amazonaws.com')) {
            // USE AWS LAMBDA FOR EXPORT
            console.log(`[Backend] Using AWS Lambda for export: ${caseId}`);
            
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/export-pdfs`, {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/zip',
                    },
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('AWS Export Error:', errorText);
                    throw new Error(`AWS Export failed: ${response.statusText}`);
                }

                return await response.blob();
            } catch (error) {
                console.error('Error calling AWS Lambda:', error);
                throw error;
            }
        } else {
            // USE LOCAL STORAGE (MOCK MODE)
            console.log(`[Mock] Starting local PDF export for case ${caseId}`);
            
            return new Promise(async (resolve, reject) => {
                try {
                    const storedFiles = await localFileStorage.getAllFilesForCase(caseId);
                    
                    if (storedFiles.size === 0) {
                        reject(new Error('No documents found. Please upload some PDF files first.'));
                        return;
                    }

                    const JSZip = (await import('jszip')).default;
                    const zip = new JSZip();

                    const groups = MOCK_DOCUMENTS_STORE[caseId] || [];
                    
                    for (const group of groups) {
                        const folderName = group.original_creditor.replace(/[/\\?%*:|"<>]/g, '-');
                        
                        for (const doc of group.documents) {
                            const fileBlob = await localFileStorage.getFile(doc.s3_key);
                            if (fileBlob) {
                                zip.folder(folderName)?.file(doc.filename, fileBlob);
                                console.log(`[Mock] Added to ZIP: ${folderName}/${doc.filename}`);
                            }
                        }
                    }

                    console.log(`[Mock] Generating ZIP with ${storedFiles.size} files...`);
                    const zipBlob = await zip.generateAsync({
                        type: 'blob',
                        compression: 'DEFLATE',
                        compressionOptions: { level: 6 }
                    });

                    console.log(`[Mock] ZIP created successfully`);
                    resolve(zipBlob);

                } catch (error) {
                    console.error('[Mock] Export failed:', error);
                    reject(error);
                }
            });
        }
    },

    downloadDocument: async (caseId: string, s3Key: string, filename: string): Promise<Blob> => {
        if (CONFIG.USE_MOCK_BACKEND) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const mockPdfContent = '%PDF-1.4';
                    const blob = new Blob([mockPdfContent], { type: 'application/pdf' });
                    console.log(`[Mock] Downloaded document: ${filename}`);
                    resolve(blob);
                }, 800);
            });
        }

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/documents/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ s3_key: s3Key }),
            });

            if (!response.ok) {
                throw new Error(`Failed to download document: ${response.statusText}`);
            }

            return await response.blob();
        } catch (error) {
            console.error('Error downloading document:', error);
            throw error;
        }
    },

    /**
     * Download a single document (for direct PDF export)
     */
    downloadSingleDocument: async (caseId: string, s3Key: string): Promise<Blob> => {
        if (CONFIG.USE_MOCK_BACKEND) {
            // Get from local storage
            console.log(`[Mock] Downloading single document: ${s3Key}`);
            const fileBlob = await localFileStorage.getFile(s3Key);
            
            if (fileBlob) {
                return fileBlob;
            } else {
                throw new Error(`Document not found: ${s3Key}`);
            }
        }

        // Real AWS implementation
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/cases/${caseId}/documents/download`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ s3_key: s3Key }),
            });

            if (!response.ok) {
                throw new Error(`Failed to download: ${response.statusText}`);
            }

            return await response.blob();
        } catch (error) {
            console.error('Download error:', error);
            throw error;
        }
    },

    triggerBrowserDownload: (blob: Blob, filename: string): void => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }
};