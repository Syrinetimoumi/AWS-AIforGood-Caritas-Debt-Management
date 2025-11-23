import { DebtGroup } from './types';

export const MOCK_DATA: DebtGroup[] = [
  {
    group_id: "1",
    original_creditor: "Vodafone",
    latest_status: "Active",
    total_group_debt: 145.00,
    urgency_level: "high",
    documents: [
      {
        document_id: "doc_002",
        filename: "scan_paigo_warning.pdf",
        s3_key: "cases/c1/scan_paigo_warning.pdf",
        sender_name: "Paigo",
        document_date: "2023-03-01",
        document_type: "Warning",
        amount_due: 145.00,
        status: "Active",
        is_latest: true,
        extraction_status: "completed"
      },
      {
        document_id: "doc_001",
        filename: "scan_vodafone_bill.pdf",
        s3_key: "cases/c1/scan_vodafone_bill.pdf",
        sender_name: "Vodafone",
        document_date: "2023-01-01",
        document_type: "Invoice",
        amount_due: 100.00,
        status: "Superseded",
        is_latest: false,
        extraction_status: "completed"
      }
    ]
  },
  {
    group_id: "2",
    original_creditor: "Zalando",
    latest_status: "Active",
    total_group_debt: 40.00,
    urgency_level: "low",
    documents: [
      {
        document_id: "doc_003",
        filename: "scan_zalando_invoice.pdf",
        s3_key: "cases/c1/scan_zalando.pdf",
        sender_name: "Zalando",
        document_date: "2023-02-15",
        document_type: "Invoice",
        amount_due: 40.00,
        status: "Active",
        is_latest: true,
        extraction_status: "completed"
      }
    ]
  },
  {
    group_id: "3",
    original_creditor: "Deutsche Bahn",
    latest_status: "Collection",
    total_group_debt: 120.50,
    urgency_level: "medium",
    documents: [
      {
        document_id: "doc_004",
        filename: "fahrpreisnacherhebung.pdf",
        s3_key: "cases/c1/db_ticket.pdf",
        sender_name: "DB Fernverkehr",
        document_date: "2023-02-20",
        document_type: "Invoice",
        amount_due: 60.00,
        status: "Superseded",
        is_latest: false,
        extraction_status: "completed"
      },
      {
        document_id: "doc_005",
        filename: "inkasso_letter.pdf",
        s3_key: "cases/c1/riverty.pdf",
        sender_name: "Riverty",
        document_date: "2023-03-10",
        document_type: "Warning",
        amount_due: 120.50,
        status: "Active",
        is_latest: true,
        extraction_status: "completed"
      }
    ]
  }
];
