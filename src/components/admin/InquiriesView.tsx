import { useMemo, useState } from 'react';
import {
  ArrowRightCircle,
  Download,
  Inbox,
  Mail,
  Paperclip,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SERVICE_OPTIONS } from '../../config/studioConfig';
import {
  INQUIRY_STATUS_LABELS,
  InquiryRecord,
  InquiryStatus,
} from '../../types/admin';
import { ConfirmDialog } from './ConfirmDialog';

interface InquiriesViewProps {
  inquiries: InquiryRecord[];
  selectedInquiry: InquiryRecord | null;
  onSelectInquiry: (inquiry: InquiryRecord | null) => void;
  onUpdateStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onConvertToProject: (inquiry: InquiryRecord) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
}

const STATUS_FILTER_OPTIONS: ('all' | InquiryStatus)[] = [
  'all',
  'new',
  'in_review',
  'quoted',
  'converted',
  'archived',
];

export function InquiriesView({
  inquiries,
  selectedInquiry,
  onSelectInquiry,
  onUpdateStatus,
  onConvertToProject,
  onDeleteInquiry,
}: InquiriesViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && item.service !== serviceFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.brandName || '').toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [inquiries, search, statusFilter, serviceFilter]);

  const handleDownloadFile = (item: InquiryRecord) => {
    if (!item.referenceFileData || !item.referenceFileName) return;
    const link = document.createElement('a');
    link.href = item.referenceFileData;
    link.download = item.referenceFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteInquiry(deleteTarget.id);
      if (selectedInquiry?.id === deleteTarget.id) onSelectInquiry(null);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 aura-fade-in">
      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-[#E4D9F2] p-4 flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#68587A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, brand, or brief…"
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#DCCFED] bg-[#FCFAFE] focus:bg-white focus:outline-none focus:border-[#2D144B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter inquiries by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | InquiryStatus)}
            className="px-3 py-2 text-xs border border-[#DCCFED] bg-white text-[#2D144B]"
          >
            {STATUS_FILTER_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st === 'all' ? 'All Statuses' : INQUIRY_STATUS_LABELS[st]}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter inquiries by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="px-3 py-2 text-xs border border-[#DCCFED] bg-white text-[#2D144B]"
          >
            <option value="all">All Services</option>
            {SERVICE_OPTIONS.map((svc) => (
              <option key={svc} value={svc}>
                {svc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="bg-white border border-[#E4D9F2]">
        {filtered.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <Inbox className="w-7 h-7 text-[#9D86C4] mx-auto" />
            <p className="text-sm font-medium text-[#2D144B]">
              {inquiries.length === 0 ? 'No project inquiries yet' : 'No inquiries match your filters'}
            </p>
            <p className="text-xs text-[#68587A]">
              {inquiries.length === 0
                ? 'Submitted forms from the live AURA DIGITAL website appear here in real time.'
                : 'Try clearing your search term or status filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FCFAFE] text-[#68587A] border-b border-[#F2ECF8]">
                <tr>
                  <th className="py-3 px-5 font-medium">Customer / Brand</th>
                  <th className="py-3 px-4 font-medium">Service</th>
                  <th className="py-3 px-4 font-medium">Budget</th>
                  <th className="py-3 px-4 font-medium">File</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Submitted</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECF8]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-[#F9F6FD] transition-colors ${
                      selectedInquiry?.id === item.id ? 'bg-[#F5F0FA]' : ''
                    }`}
                  >
                    <td
                      className="py-3.5 px-5 cursor-pointer"
                      onClick={() => onSelectInquiry(item)}
                    >
                      <p className="font-medium text-[#2D144B]">{item.name}</p>
                      <p className="text-[11px] text-[#68587A]">
                        {item.brandName ? `${item.brandName} · ` : ''}
                        {item.email}
                      </p>
                    </td>
                    <td
                      className="py-3.5 px-4 text-[#3D2E4F] cursor-pointer"
                      onClick={() => onSelectInquiry(item)}
                    >
                      {item.service}
                    </td>
                    <td className="py-3.5 px-4 text-[#3D2E4F] tabular-nums whitespace-nowrap">
                      {item.budget}
                    </td>
                    <td className="py-3.5 px-4">
                      {item.referenceFileData ? (
                        <button
                          type="button"
                          onClick={() => handleDownloadFile(item)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4F39B8] hover:text-[#2D144B] cursor-pointer"
                          title={item.referenceFileName}
                        >
                          <Paperclip className="w-3 h-3" />
                          Download
                        </button>
                      ) : (
                        <span className="text-[#9D86C4]">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        aria-label={`Status for ${item.name}`}
                        disabled={busyId === item.id}
                        value={item.status}
                        onChange={async (e) => {
                          setBusyId(item.id);
                          try {
                            await onUpdateStatus(item.id, e.target.value as InquiryStatus);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="px-2 py-1 text-[11px] border border-[#DCCFED] bg-white text-[#2D144B]"
                      >
                        {(['new', 'in_review', 'quoted', 'converted', 'archived'] as InquiryStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {INQUIRY_STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#68587A] tabular-nums whitespace-nowrap">
                      {item.createdAt?.toDate
                        ? item.createdAt.toDate().toLocaleDateString(undefined, {
                            dateStyle: 'medium',
                          })
                        : 'Pending'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectInquiry(item)}
                          className="px-2.5 py-1 border border-[#DCCFED] text-[11px] text-[#2D144B] hover:bg-[#E9E0F5] cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete inquiry ${item.id}`}
                          className="p-1.5 text-[#68587A] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inquiry Detail Slide-Over Drawer */}
      {selectedInquiry && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1C0D2E]/50 backdrop-blur-xs aura-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Inquiry details"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectInquiry(null);
          }}
        >
          <div className="w-full max-w-xl h-full bg-white border-l border-[#DCCFED] shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-[#EDE6F5] bg-[#FCFAFE] flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] text-[#68587A] tabular-nums">
                  {selectedInquiry.id}
                </p>
                <h3 className="font-editorial text-3xl text-[#2D144B] mt-0.5">
                  {selectedInquiry.name}
                </h3>
                {selectedInquiry.brandName && (
                  <p className="text-xs text-[#68587A] mt-0.5">{selectedInquiry.brandName}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onSelectInquiry(null)}
                aria-label="Close inquiry details"
                className="p-2 text-[#3D2E4F] hover:bg-[#E9E0F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm">
              <div className="grid grid-cols-2 gap-4 text-xs pb-5 border-b border-[#F2ECF8]">
                <div>
                  <span className="block text-[#68587A]">Email</span>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="font-medium text-[#2D144B] underline underline-offset-2 break-all"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
                <div>
                  <span className="block text-[#68587A]">Phone / WhatsApp</span>
                  <span className="font-medium text-[#2D144B]">
                    {selectedInquiry.phone || 'Not provided'}
                  </span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Selected Service</span>
                  <span className="font-medium text-[#2D144B]">{selectedInquiry.service}</span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Estimated Budget</span>
                  <span className="font-medium text-[#2D144B] tabular-nums">
                    {selectedInquiry.budget}
                  </span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Submitted Date</span>
                  <span className="font-mono text-[11px] text-[#2D144B] tabular-nums">
                    {selectedInquiry.createdAt?.toDate
                      ? selectedInquiry.createdAt.toDate().toLocaleString()
                      : 'Pending server timestamp'}
                  </span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Workflow Status</span>
                  <span className="font-medium text-[#2D144B]">
                    {INQUIRY_STATUS_LABELS[selectedInquiry.status]}
                  </span>
                </div>
              </div>

              {selectedInquiry.sourcePackage && (
                <p className="text-xs text-[#68587A]">
                  Source reference:{' '}
                  <strong className="text-[#2D144B]">{selectedInquiry.sourcePackage}</strong>
                </p>
              )}

              <div>
                <h4 className="text-xs font-semibold text-[#2D144B] mb-2">Project Description</h4>
                <p className="text-sm text-[#3D2E4F] leading-relaxed whitespace-pre-line bg-[#FCFAFE] border border-[#EDE6F5] p-4">
                  {selectedInquiry.description}
                </p>
              </div>

              {selectedInquiry.referenceFileData && selectedInquiry.referenceFileName && (
                <div className="p-4 bg-[#F5F0FA] border border-[#DCCFED] flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#68587A]">Uploaded Reference File</p>
                    <p className="text-xs font-medium text-[#2D144B] truncate mt-0.5">
                      {selectedInquiry.referenceFileName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(selectedInquiry)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2D144B] text-white text-xs font-medium hover:bg-[#4B2378] cursor-pointer shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download
                  </button>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#EDE6F5] bg-[#FCFAFE] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <a
                  href={`mailto:${selectedInquiry.email}?subject=${encodeURIComponent(
                    `Re: ${selectedInquiry.service} Inquiry — AURA DIGITAL (${selectedInquiry.id})`
                  )}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D144B] text-[#2D144B] text-xs font-medium hover:bg-[#E9E0F5] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Reply via Email
                </a>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selectedInquiry)}
                  className="px-3 py-2 text-xs text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  Delete
                </button>
              </div>

              {selectedInquiry.status === 'converted' ? (
                <span className="text-xs font-medium text-[#16A34A]">
                  Converted ({selectedInquiry.convertedProjectId || 'Project created'})
                </span>
              ) : (
                <button
                  type="button"
                  disabled={busyId === selectedInquiry.id}
                  onClick={async () => {
                    setBusyId(selectedInquiry.id);
                    try {
                      await onConvertToProject(selectedInquiry);
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <ArrowRightCircle className="w-3.5 h-3.5" />
                  Convert to Project
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete inquiry record?"
        description={
          deleteTarget
            ? `This permanently deletes the inquiry from ${deleteTarget.name} (${deleteTarget.id}). This action cannot be undone.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
