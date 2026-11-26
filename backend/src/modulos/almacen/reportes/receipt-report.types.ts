export type ReceiptReportKind = 'production' | 'returns';

export interface ReceiptReportItem {
  code: number;
  product: string;
  presentation: string;
  unit: string;
  expected: number;
  received: number | null;
  context: string;
}

export interface ReceiptReportRecord {
  id: string;
  title: string;
  received: boolean;
  registeredAt: Date;
  registeredBy: string;
  receivedAt: Date | null;
  receivedBy: string | null;
  items: ReceiptReportItem[];
  notes: Array<{ label: string; text: string }>;
}

export interface ReceiptReport {
  kind: ReceiptReportKind;
  from: string;
  to: string;
  generatedAt: Date;
  generatedBy: string;
  records: ReceiptReportRecord[];
}
