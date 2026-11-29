export type EvidenceType = 'sumber' | 'estimasi';
export type Confidence = 'rendah' | 'sedang' | 'tinggi';

export interface KbEntry {
  id: string;
  category: string;
  plants: string[];
  title: string;
  content: string;
  recommendation: string;
  sourceIds: string[];
  evidenceType: EvidenceType;
  confidence: Confidence;
  validationStatus: string;
  /** Tidak semua entri sesi 2 punya field ini; jangan diisi diam-diam. */
  readLevel?: string;
  verifiedAt: string;
  limitations: string;
  applicability: string;
  values?: Record<string, unknown>;
}

export interface Source {
  id: string;
  title: string;
  institution?: string;
  publishedAt?: string;
  url?: string;
  verifiedAt?: string;
  readLevel?: string;
  readLevelNote?: string;
  note?: string;
}

export interface Gap {
  id: string;
  topic: string;
  status: string;
  closed?: string[];
  open?: string[];
  detail?: string;
  decision?: string;
}

export type ReadRank = 'tidak-tercatat' | 'snippet' | 'dokumen-sebagian' | 'dokumen-penuh';
