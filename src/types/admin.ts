import type { Timestamp } from 'firebase/firestore';

export type InquiryStatus = 'new' | 'in_review' | 'quoted' | 'converted' | 'archived';

export const INQUIRY_STATUS_LABELS: Record<InquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  quoted: 'Quoted',
  converted: 'Converted',
  archived: 'Archived',
};

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  brandName?: string;
  service: string;
  budget: string;
  description: string;
  status: InquiryStatus;
  sourcePackage?: string;
  referenceFileName?: string;
  referenceFileType?: string;
  referenceFileData?: string;
  convertedProjectId?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export type ProjectStatus = 'New' | 'Pending' | 'In Progress' | 'Review' | 'Completed';

export const PROJECT_STATUSES: ProjectStatus[] = [
  'New',
  'Pending',
  'In Progress',
  'Review',
  'Completed',
];

export interface ProjectRecord {
  id: string;
  title: string;
  brandName?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  service: string;
  status: ProjectStatus;
  deadline?: string;
  internalNotes: string;
  description: string;
  quotedAmount: number;
  amountPaid: number;
  sourceInquiryId?: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface StudioServiceDoc {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: string[];
  timeline: string;
  span: 'wide' | 'standard';
  accentSurface: 'white' | 'mist';
  sortOrder: number;
  updatedAt?: Timestamp | null;
}

export interface StudioPackageDoc {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  priceNote: string;
  timeline: string;
  revisions: string;
  featured: boolean;
  serviceMap: string;
  budgetMap: string;
  features: string[];
  sortOrder: number;
  updatedAt?: Timestamp | null;
}

export interface SiteSettingsDoc {
  studioName: string;
  displayBrandName: string;
  tagline: string;
  contactEmail: string;
  adminEmail: string;
  whatsappNumber: string;
  whatsappMessage: string;
  locationNote: string;
  responseExpectation: string;
  heroTitleLine1: string;
  heroTitleAccent: string;
  heroSubtitle: string;
  aboutHeading: string;
  aboutBody: string;
  updatedAt?: Timestamp | null;
}

export interface CustomerSummary {
  emailKey: string;
  name: string;
  email: string;
  phone?: string;
  brandName?: string;
  inquiries: InquiryRecord[];
  projects: ProjectRecord[];
  totalPaid: number;
  totalQuoted: number;
  latestActivityMs: number;
}
