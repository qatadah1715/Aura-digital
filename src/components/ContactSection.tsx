import { useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  Loader2,
  Mail,
  MessageCircle,
  Paperclip,
  X,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  BudgetOption,
  SERVICE_OPTIONS,
  ServiceOption,
} from '../config/studioConfig';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildWhatsappUrl,
  generateInquiryId,
  INQUIRY_LIMITS,
  InquiryValidationErrors,
  sanitizeInquiryInput,
  sanitizeWhatsappDigits,
  validateInquiryInput,
} from '../lib/validation';
import type { SiteSettingsDoc } from '../types/admin';

interface ContactSectionProps {
  settings: SiteSettingsDoc;
  preselectedService?: ServiceOption;
  preselectedBudget?: BudgetOption;
  sourcePackage?: string;
  onClearPreselect?: () => void;
}

interface SubmissionReceipt {
  id: string;
  service: ServiceOption;
  email: string;
  fileName?: string;
  submittedAt: string;
}

interface AttachedFile {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export function ContactSection({
  settings,
  preselectedService,
  preselectedBudget,
  sourcePackage,
  onClearPreselect,
}: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [brandName, setBrandName] = useState('');
  const [service, setService] = useState<ServiceOption>('Brand Identity Kit');
  const [budget, setBudget] = useState<BudgetOption>('$500 - $1,000');
  const [description, setDescription] = useState('');
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null);
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmissionReceipt | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (preselectedService) setService(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (preselectedBudget) setBudget(preselectedBudget);
  }, [preselectedBudget]);

  const savedWaDigits = (() => {
    try {
      const local = window.localStorage.getItem('aura_digital_whatsapp_number');
      return sanitizeWhatsappDigits(settings.whatsappNumber || local || '');
    } catch {
      return sanitizeWhatsappDigits(settings.whatsappNumber || '');
    }
  })();

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
    } catch {
      // Ignore clipboard API restrictions
    }
    setEmailCopied(true);
    setTimeout(() => setEmailCopied(false), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = INQUIRY_LIMITS.REF_FILE_ALLOWED_TYPES as readonly string[];
    if (!allowed.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        referenceFile: 'Accepted formats: PDF, PNG, JPG, WEBP, or TXT.',
      }));
      e.target.value = '';
      return;
    }

    if (file.size > INQUIRY_LIMITS.REF_FILE_MAX_BYTES) {
      setErrors((prev) => ({
        ...prev,
        referenceFile: 'Reference file must be under 240 KB.',
      }));
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result.length > 360000) {
        setErrors((prev) => ({
          ...prev,
          referenceFile: 'Encoded file is too large. Please choose a smaller file.',
        }));
        return;
      }
      setAttachedFile({
        name: file.name.slice(0, INQUIRY_LIMITS.REF_FILE_NAME_MAX),
        type: file.type,
        size: file.size,
        dataUrl: result,
      });
      setErrors((prev) => ({ ...prev, referenceFile: undefined }));
    };
    reader.onerror = () => {
      setErrors((prev) => ({
        ...prev,
        referenceFile: 'Unable to read that file. Please try another.',
      }));
    };
    reader.readAsDataURL(file);
  };

  const clearAttachedFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setErrors((prev) => ({ ...prev, referenceFile: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validationErrors = validateInquiryInput({
      name,
      email,
      phone,
      brandName,
      service,
      budget,
      description,
      sourcePackage,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const sanitized = sanitizeInquiryInput({
      name,
      email,
      phone,
      brandName,
      service,
      budget,
      description,
      sourcePackage,
    });
    const inquiryId = generateInquiryId();
    const docPath = `inquiries/${inquiryId}`;

    try {
      const payload: Record<string, unknown> = {
        name: sanitized.name,
        email: sanitized.email,
        service: sanitized.service,
        budget: sanitized.budget,
        description: sanitized.description,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (sanitized.phone) payload.phone = sanitized.phone;
      if (sanitized.brandName) payload.brandName = sanitized.brandName;
      if (sanitized.sourcePackage) payload.sourcePackage = sanitized.sourcePackage;
      if (attachedFile) {
        payload.referenceFileName = attachedFile.name;
        payload.referenceFileType = attachedFile.type;
        payload.referenceFileData = attachedFile.dataUrl;
      }

      await setDoc(doc(db, 'inquiries', inquiryId), payload);

      setReceipt({
        id: inquiryId,
        service: sanitized.service,
        email: sanitized.email,
        fileName: attachedFile?.name,
        submittedAt: new Date().toLocaleString(undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
      });
      setName('');
      setEmail('');
      setPhone('');
      setBrandName('');
      setDescription('');
      clearAttachedFile();
      if (onClearPreselect) onClearPreselect();
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      } catch {
        // Error logged with full Firestore context above; show honest UI failure
      }
      setSubmitError(
        'We could not save your inquiry to the database right now. Your details were not lost—please try again or email us directly using the link below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoFallback = `mailto:${settings.contactEmail}?subject=${encodeURIComponent(
    `Project Inquiry: ${service}`
  )}&body=${encodeURIComponent(
    `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nBrand: ${brandName}\nService: ${service}\nBudget: ${budget}\n\nProject Brief:\n${description}`
  )}`;

  return (
    <section
      id="contact"
      className="py-24 md:py-32 px-6 md:px-10 bg-[#F5F0FA] border-t border-[#E6DAF2]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-xs text-[#68587A] mb-3">08. Contact Us</p>
            <h2 className="font-editorial text-4xl md:text-5xl text-[#2D144B] leading-[1.08]">
              Let’s build something worth remembering.
            </h2>
            <p className="text-sm leading-relaxed text-[#3D2E4F] mt-5 max-w-md">
              Share your brand idea, timeline, and goals. Every inquiry is stored directly in our
              studio backend and appears immediately inside the admin dashboard.
            </p>
          </div>

          <div className="border-t border-[#DCCFED] pt-6 space-y-5">
            <div>
              <p className="text-xs text-[#68587A] mb-1.5">Direct Studio Email</p>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#2D144B] hover:underline underline-offset-4"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {settings.contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 text-xs text-[#68587A] hover:text-[#2D144B] cursor-pointer"
                >
                  {emailCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#2D144B]" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#68587A] mb-1.5">WhatsApp Direct</p>
              {savedWaDigits.length >= 7 ? (
                <a
                  href={buildWhatsappUrl(savedWaDigits, settings.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#2D144B] text-[#2D144B] text-xs font-medium hover:bg-[#2D144B] hover:text-white transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Message on WhatsApp
                </a>
              ) : (
                <p className="text-xs text-[#3D2E4F] leading-relaxed">
                  Configure your WhatsApp number inside Settings in the Admin Dashboard or via the
                  floating WhatsApp button.
                </p>
              )}
            </div>

            <div className="pt-2 space-y-1 text-xs text-[#68587A]">
              <p>{settings.responseExpectation}</p>
              <p>{settings.locationNote}</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#DCCFED] p-7 sm:p-10">
          {receipt ? (
            <div className="py-8 space-y-6 aura-fade-in" role="status" aria-live="polite">
              <div className="w-11 h-11 rounded-full bg-[#E9E0F5] text-[#2D144B] flex items-center justify-center">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-editorial text-3xl text-[#2D144B]">
                  Inquiry received and saved
                </h3>
                <p className="text-sm text-[#3D2E4F] mt-2 leading-relaxed max-w-lg">
                  Your project brief for <strong>{receipt.service}</strong> has been stored in our
                  studio database. We will reply to <strong>{receipt.email}</strong> within 1–2
                  business days.
                </p>
              </div>
              <div className="border-t border-b border-[#EDE6F5] py-4 flex flex-wrap gap-x-10 gap-y-3 text-xs">
                <div>
                  <span className="block text-[#68587A]">Reference ID</span>
                  <span className="font-mono font-medium text-[#2D144B] tabular-nums">
                    {receipt.id}
                  </span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Recorded</span>
                  <span className="font-medium text-[#2D144B]">{receipt.submittedAt}</span>
                </div>
                {receipt.fileName && (
                  <div>
                    <span className="block text-[#68587A]">Reference File</span>
                    <span className="font-medium text-[#2D144B]">{receipt.fileName}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#DCCFED] text-xs font-medium text-[#2D144B] hover:bg-[#F5F0FA] transition-colors cursor-pointer"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {sourcePackage && (
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EDE6F5] text-xs">
                  <span className="text-[#3D2E4F]">
                    Pre-selected from: <strong className="text-[#2D144B]">{sourcePackage}</strong>
                  </span>
                  {onClearPreselect && (
                    <button
                      type="button"
                      onClick={onClearPreselect}
                      className="text-[#68587A] hover:text-[#2D144B] underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}

              {submitError && (
                <div
                  className="p-4 border border-red-200 bg-red-50/70 text-red-900 text-xs space-y-2"
                  role="alert"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{submitError}</p>
                  </div>
                  <a
                    href={mailtoFallback}
                    className="inline-block font-medium underline underline-offset-4 text-red-900"
                  >
                    Send directly via your email client instead
                  </a>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="inquiry-name"
                    type="text"
                    required
                    maxLength={INQUIRY_LIMITS.NAME_MAX}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Your name"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border focus:outline-none focus:border-[#2D144B] text-[#1C0D2E] transition-colors ${
                      errors.name ? 'border-red-500' : 'border-[#DCCFED]'
                    }`}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && (
                    <p className="text-[11px] text-red-700 mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-email"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="inquiry-email"
                    type="email"
                    required
                    maxLength={INQUIRY_LIMITS.EMAIL_MAX}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="you@brand.com"
                    className={`w-full px-3.5 py-2.5 text-sm bg-white border focus:outline-none focus:border-[#2D144B] text-[#1C0D2E] transition-colors ${
                      errors.email ? 'border-red-500' : 'border-[#DCCFED]'
                    }`}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <p className="text-[11px] text-red-700 mt-1">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-phone"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Phone / WhatsApp <span className="text-[#68587A] font-normal">(optional)</span>
                  </label>
                  <input
                    id="inquiry-phone"
                    type="tel"
                    maxLength={INQUIRY_LIMITS.PHONE_MAX}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="Optional contact number"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E]"
                  />
                  {errors.phone && (
                    <p className="text-[11px] text-red-700 mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-brand"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Brand Name <span className="text-[#68587A] font-normal">(optional)</span>
                  </label>
                  <input
                    id="inquiry-brand"
                    type="text"
                    maxLength={INQUIRY_LIMITS.BRAND_MAX}
                    value={brandName}
                    onChange={(e) => {
                      setBrandName(e.target.value);
                      if (errors.brandName) setErrors((prev) => ({ ...prev, brandName: undefined }));
                    }}
                    placeholder="Company or project name"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E]"
                  />
                  {errors.brandName && (
                    <p className="text-[11px] text-red-700 mt-1">{errors.brandName}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="inquiry-service"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Selected Service
                  </label>
                  <select
                    id="inquiry-service"
                    value={service}
                    onChange={(e) => setService(e.target.value as ServiceOption)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E]"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inquiry-budget"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Estimated Budget
                  </label>
                  <select
                    id="inquiry-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value as BudgetOption)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E]"
                  >
                    {BUDGET_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="inquiry-description"
                    className="block text-xs font-medium text-[#2D144B]"
                  >
                    Project Description
                  </label>
                  <span className="font-mono text-[11px] text-[#68587A] tabular-nums">
                    {description.length}/{INQUIRY_LIMITS.DESCRIPTION_MAX}
                  </span>
                </div>
                <textarea
                  id="inquiry-description"
                  rows={4}
                  required
                  maxLength={INQUIRY_LIMITS.DESCRIPTION_MAX}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (errors.description) {
                      setErrors((prev) => ({ ...prev, description: undefined }));
                    }
                  }}
                  placeholder="Tell us about your brand, audience, timeline, and the deliverables you need."
                  className={`w-full px-3.5 py-2.5 text-sm bg-white border focus:outline-none focus:border-[#2D144B] text-[#1C0D2E] resize-y transition-colors ${
                    errors.description ? 'border-red-500' : 'border-[#DCCFED]'
                  }`}
                  aria-invalid={Boolean(errors.description)}
                />
                {errors.description && (
                  <p className="text-[11px] text-red-700 mt-1">{errors.description}</p>
                )}
              </div>

              {/* Optional Reference File Attachment */}
              <div>
                <label className="block text-xs font-medium text-[#2D144B] mb-1.5">
                  Reference File <span className="text-[#68587A] font-normal">(optional · max 240 KB)</span>
                </label>
                {attachedFile ? (
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 bg-[#F5F0FA] border border-[#DCCFED] text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Paperclip className="w-3.5 h-3.5 text-[#2D144B] shrink-0" />
                      <span className="truncate font-medium text-[#2D144B]">
                        {attachedFile.name}
                      </span>
                      <span className="text-[#68587A] shrink-0 font-mono text-[11px] tabular-nums">
                        {Math.max(1, Math.round(attachedFile.size / 1024))} KB
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={clearAttachedFile}
                      aria-label="Remove attached file"
                      className="p-1 text-[#68587A] hover:text-[#2D144B] cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      id="inquiry-file"
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
                      onChange={handleFileChange}
                      className="block w-full text-xs text-[#68587A] file:mr-3 file:py-2 file:px-4 file:border file:border-[#DCCFED] file:text-xs file:font-medium file:bg-[#FCFAFE] file:text-[#2D144B] hover:file:bg-[#E9E0F5] file:cursor-pointer cursor-pointer"
                    />
                  </div>
                )}
                {errors.referenceFile && (
                  <p className="text-[11px] text-red-700 mt-1">{errors.referenceFile}</p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <p className="text-[11px] text-[#68587A]">
                  Saved securely to the connected studio database.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#4F39B8] text-white text-sm font-medium hover:bg-[#2D144B] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending Inquiry
                    </>
                  ) : (
                    <>
                      Submit Project Inquiry
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
