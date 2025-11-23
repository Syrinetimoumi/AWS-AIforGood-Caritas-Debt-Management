export interface DebtDocument {
  document_id: string;
  filename: string;
  s3_key: string; // Path in caritas-ai-solution bucket
  sender_name: string;
  document_date: string; // ISO Date string YYYY-MM-DD
  document_type: 'Invoice' | 'Warning' | 'Court Order' | 'Payment Plan' | 'Unknown';
  amount_due: number;
  status: 'Active' | 'Superseded' | 'Paid';
  is_latest: boolean;
  extraction_status: 'pending' | 'processing' | 'completed' | 'failed';
}

export interface DebtGroup {
  group_id: string;
  original_creditor: string;
  latest_status: string;
  total_group_debt: number;
  urgency_level: 'low' | 'medium' | 'high';
  documents: DebtDocument[];
}

export interface CaseMetadata {
  id: string; // Unique Case UUID
  caseNumber: string; // Human readable ID e.g. CASE-2024-001
  clientName: string;
  counselorName: string;
  status: 'Active' | 'Closed' | 'New' | 'Pending';
  createdAt: string;
  updatedAt: string;
}

/**
 * DYNAMODB TABLE SCHEMA: "Caritas_Cases_v1"
 * 
 * Partition Key (PK): string
 * Sort Key (SK): string
 * 
 * ACCESS PATTERNS:
 * 
 * 1. Get Dashboard Cases (List all cases for a counselor):
 *    Query: GSI1_PK = "COUNSELOR#{counselorId}"
 *    (GSI1 enables efficient querying without scanning the whole table)
 * 
 * 2. Get Case Metadata:
 *    PK = "CASE#{caseId}"
 *    SK = "METADATA"
 * 
 * 3. Get All Case Documents:
 *    PK = "CASE#{caseId}"
 *    SK begins_with "DOC#"
 * 
 * 4. Get Group Logic (Optional - if groups are persisted):
 *    PK = "CASE#{caseId}"
 *    SK begins_with "GROUP#"
 */
