import { BUDGET_OPTIONS, BudgetOption, SERVICE_OPTIONS, ServiceOption } from '../config/studioConfig';

/**
 * Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules.
 */
export const INQUIRY_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_MAX: 40,
  BRAND_MAX: 120,
  DESCRIPTION_MIN: 15,
  DESCRIPTION_MAX: 2500,
  SOURCE_PACKAGE_MAX: 80,
  REF_FILE_NAME_MAX: 140,
  REF_FILE_MAX_BYTES: 240_000, // ~240KB raw => safely under 360KB base64 Firestore cap
  REF_FILE_ALLOWED_TYPES: [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'text/plain',
  ] as const,
} as const;

export interface InquiryFormInput {
  name: string;
  email: string;
  phone?: string;
  brandName?: string;
  service: ServiceOption;
  budget: BudgetOption;
  description: string;
  sourcePackage?: string;
}

export interface InquiryValidationErrors {
  name?: string;
  email?: string;
  phone?: string;
  brandName?: string;
  service?: string;
  budget?: string;
  description?: string;
  referenceFile?: string;
}

export function sanitizeInquiryInput(input: InquiryFormInput): InquiryFormInput {
  const sanitized: InquiryFormInput = {
    name: input.name.trim().slice(0, INQUIRY_LIMITS.NAME_MAX),
    email: input.email.trim().toLowerCase().slice(0, INQUIRY_LIMITS.EMAIL_MAX),
    service: input.service,
    budget: input.budget,
    description: input.description.trim().slice(0, INQUIRY_LIMITS.DESCRIPTION_MAX),
  };
  if (input.phone && input.phone.trim().length > 0) {
    sanitized.phone = input.phone.trim().slice(0, INQUIRY_LIMITS.PHONE_MAX);
  }
  if (input.brandName && input.brandName.trim().length > 0) {
    sanitized.brandName = input.brandName.trim().slice(0, INQUIRY_LIMITS.BRAND_MAX);
  }
  if (input.sourcePackage && input.sourcePackage.trim().length > 0) {
    sanitized.sourcePackage = input.sourcePackage.trim().slice(0, INQUIRY_LIMITS.SOURCE_PACKAGE_MAX);
  }
  return sanitized;
}

export function validateInquiryInput(raw: InquiryFormInput): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  const name = raw.name.trim();
  const email = raw.email.trim();
  const description = raw.description.trim();

  if (name.length < INQUIRY_LIMITS.NAME_MIN) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > INQUIRY_LIMITS.NAME_MAX) {
    errors.name = `Name must be under ${INQUIRY_LIMITS.NAME_MAX} characters.`;
  }

  if (email.length < INQUIRY_LIMITS.EMAIL_MIN || !INQUIRY_LIMITS.EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  } else if (email.length > INQUIRY_LIMITS.EMAIL_MAX) {
    errors.email = `Email must be under ${INQUIRY_LIMITS.EMAIL_MAX} characters.`;
  }

  if (raw.phone && raw.phone.trim().length > INQUIRY_LIMITS.PHONE_MAX) {
    errors.phone = `Phone number must be under ${INQUIRY_LIMITS.PHONE_MAX} characters.`;
  }

  if (raw.brandName && raw.brandName.trim().length > INQUIRY_LIMITS.BRAND_MAX) {
    errors.brandName = `Brand name must be under ${INQUIRY_LIMITS.BRAND_MAX} characters.`;
  }

  if (!SERVICE_OPTIONS.includes(raw.service)) {
    errors.service = 'Please choose a valid studio service.';
  }

  if (!BUDGET_OPTIONS.includes(raw.budget)) {
    errors.budget = 'Please choose a valid budget range.';
  }

  if (description.length < INQUIRY_LIMITS.DESCRIPTION_MIN) {
    errors.description = 'Please share a brief description of at least 15 characters.';
  } else if (description.length > INQUIRY_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Project brief must be under ${INQUIRY_LIMITS.DESCRIPTION_MAX} characters.`;
  }

  return errors;
}

function generateStampedId(prefix: string): string {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear().toString().slice(-2),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const randomValues = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(randomValues);
    for (let i = 0; i < randomValues.length; i += 1) {
      suffix += chars[randomValues[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 6; i += 1) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `${prefix}-${stamp}-${suffix}`;
}

export function generateInquiryId(): string {
  return generateStampedId('AURA');
}

export function generateProjectId(): string {
  return generateStampedId('PRJ');
}

export function sanitizeWhatsappDigits(raw: string): string {
  return raw.replace(/[^\d]/g, '').slice(0, 15);
}

export function buildWhatsappUrl(phoneDigits: string, message: string): string {
  const cleanDigits = sanitizeWhatsappDigits(phoneDigits);
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanDigits}?text=${encodedMsg}`;
}

export function formatCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function slugifyId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned.length >= 3 ? cleaned : `${fallbackPrefix}-${Date.now().toString(36)}`;
}
