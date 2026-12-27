import { useMemo, useState } from 'react';
import { Mail, MessageCircle, Search, Users, X } from 'lucide-react';
import { buildWhatsappUrl, formatCurrency, sanitizeWhatsappDigits } from '../../lib/validation';
import {
  CustomerSummary,
  INQUIRY_STATUS_LABELS,
  InquiryRecord,
  ProjectRecord,
} from '../../types/admin';

interface CustomersViewProps {
  inquiries: InquiryRecord[];
  projects: ProjectRecord[];
  onSelectInquiry: (inquiry: InquiryRecord) => void;
  onSelectProject: (project: ProjectRecord) => void;
}

export function CustomersView({
  inquiries,
  projects,
  onSelectInquiry,
  onSelectProject,
}: CustomersViewProps) {
  const [search, setSearch] = useState('');
  const [activeEmail, setActiveEmail] = useState<string | null>(null);

  const customers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();

    const ensure = (email: string, name: string, phone?: string, brandName?: string) => {
      const key = email.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          emailKey: key,
          name,
          email: email.trim(),
          phone,
          brandName,
          inquiries: [],
          projects: [],
          totalPaid: 0,
          totalQuoted: 0,
          latestActivityMs: 0,
        });
      }
      const existing = map.get(key)!;
      if (!existing.phone && phone) existing.phone = phone;
      if (!existing.brandName && brandName) existing.brandName = brandName;
      return existing;
    };

    inquiries.forEach((inq) => {
      const entry = ensure(inq.email, inq.name, inq.phone, inq.brandName);
      entry.inquiries.push(inq);
      const ms = inq.createdAt?.toMillis ? inq.createdAt.toMillis() : 0;
      if (ms > entry.latestActivityMs) entry.latestActivityMs = ms;
    });

    projects.forEach((proj) => {
      const entry = ensure(proj.customerEmail, proj.customerName, proj.customerPhone, proj.brandName);
      entry.projects.push(proj);
      entry.totalPaid += Number.isFinite(proj.amountPaid) ? proj.amountPaid : 0;
      entry.totalQuoted += Number.isFinite(proj.quotedAmount) ? proj.quotedAmount : 0;
      const ms = proj.updatedAt?.toMillis
        ? proj.updatedAt.toMillis()
        : proj.createdAt?.toMillis
        ? proj.createdAt.toMillis()
        : 0;
      if (ms > entry.latestActivityMs) entry.latestActivityMs = ms;
    });

    return Array.from(map.values()).sort((a, b) => b.latestActivityMs - a.latestActivityMs);
  }, [inquiries, projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.brandName || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q)
    );
  }, [customers, search]);

  const selectedCustomer = customers.find((c) => c.emailKey === activeEmail) || null;

  return (
    <div className="space-y-6 aura-fade-in">
      <div className="bg-white border border-[#E4D9F2] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md min-w-[200px]">
          <Search className="w-4 h-4 text-[#68587A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, email, or brand…"
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#DCCFED] bg-[#FCFAFE] focus:bg-white focus:outline-none focus:border-[#2D144B]"
          />
        </div>
        <p className="text-xs text-[#68587A] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'customer' : 'customers'}
        </p>
      </div>

      <div className="bg-white border border-[#E4D9F2]">
        {filtered.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <Users className="w-7 h-7 text-[#9D86C4] mx-auto" />
            <p className="text-sm font-medium text-[#2D144B]">
              {customers.length === 0 ? 'No customer records yet' : 'No matching customers'}
            </p>
            <p className="text-xs text-[#68587A] max-w-md mx-auto">
              Customers are automatically grouped from real inquiries and projects by email address
              so records stay accurate with zero duplicates.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FCFAFE] text-[#68587A] border-b border-[#F2ECF8]">
                <tr>
                  <th className="py-3 px-5 font-medium">Customer</th>
                  <th className="py-3 px-4 font-medium">Contact</th>
                  <th className="py-3 px-4 font-medium text-right">Inquiries</th>
                  <th className="py-3 px-4 font-medium text-right">Projects</th>
                  <th className="py-3 px-4 font-medium">Latest Status</th>
                  <th className="py-3 px-5 font-medium text-right">Paid Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECF8]">
                {filtered.map((c) => {
                  const latestStatus =
                    c.projects[0]?.status ||
                    (c.inquiries[0] ? INQUIRY_STATUS_LABELS[c.inquiries[0].status] : '—');
                  return (
                    <tr
                      key={c.emailKey}
                      onClick={() => setActiveEmail(c.emailKey)}
                      className="hover:bg-[#F9F6FD] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-medium text-[#2D144B]">{c.name}</p>
                        <p className="text-[11px] text-[#68587A]">{c.brandName || '—'}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-[#3D2E4F]">{c.email}</p>
                        {c.phone && <p className="text-[11px] text-[#68587A]">{c.phone}</p>}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#3D2E4F]">
                        {c.inquiries.length}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#3D2E4F]">
                        {c.projects.length}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#2D144B]">{latestStatus}</td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums font-medium text-[#2D144B]">
                        {formatCurrency(c.totalPaid)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile Drawer */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1C0D2E]/50 backdrop-blur-xs aura-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveEmail(null);
          }}
        >
          <div className="w-full max-w-xl h-full bg-white border-l border-[#DCCFED] shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-5 border-b border-[#EDE6F5] bg-[#FCFAFE] flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] text-[#68587A]">Customer Profile</p>
                <h3 className="font-editorial text-3xl text-[#2D144B]">
                  {selectedCustomer.name}
                </h3>
                <p className="text-xs text-[#68587A] mt-0.5">
                  {selectedCustomer.brandName ? `${selectedCustomer.brandName} · ` : ''}
                  {selectedCustomer.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveEmail(null)}
                aria-label="Close customer profile"
                className="p-2 text-[#3D2E4F] hover:bg-[#E9E0F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-xs">
              <div className="grid grid-cols-2 gap-4 p-4 bg-[#F5F0FA] border border-[#DCCFED]">
                <div>
                  <span className="block text-[#68587A]">Total Paid</span>
                  <span className="text-xl font-semibold text-[#2D144B] tabular-nums">
                    {formatCurrency(selectedCustomer.totalPaid)}
                  </span>
                </div>
                <div>
                  <span className="block text-[#68587A]">Total Quoted</span>
                  <span className="text-xl font-semibold text-[#2D144B] tabular-nums">
                    {formatCurrency(selectedCustomer.totalQuoted)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <a
                  href={`mailto:${selectedCustomer.email}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2D144B] text-white font-medium hover:bg-[#4B2378]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email Customer
                </a>
                {selectedCustomer.phone &&
                  sanitizeWhatsappDigits(selectedCustomer.phone).length >= 7 && (
                    <a
                      href={buildWhatsappUrl(
                        selectedCustomer.phone,
                        `Hello ${selectedCustomer.name}, reaching out from Aura Digital.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D144B] text-[#2D144B] font-medium hover:bg-[#E9E0F5]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </a>
                  )}
              </div>

              <div className="space-y-3 border-t border-[#F2ECF8] pt-5">
                <h4 className="font-semibold text-[#2D144B]">
                  Projects ({selectedCustomer.projects.length})
                </h4>
                {selectedCustomer.projects.length === 0 ? (
                  <p className="text-[#68587A]">No projects yet.</p>
                ) : (
                  selectedCustomer.projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActiveEmail(null);
                        onSelectProject(p);
                      }}
                      className="w-full p-3.5 border border-[#EDE6F5] hover:bg-[#FCFAFE] flex items-center justify-between text-left cursor-pointer"
                    >
                      <div>
                        <p className="font-medium text-[#2D144B]">{p.title}</p>
                        <p className="text-[11px] text-[#68587A]">
                          {p.service} · {p.status}
                        </p>
                      </div>
                      <span className="font-mono text-[#2D144B] tabular-nums">
                        {formatCurrency(p.amountPaid)}
                      </span>
                    </button>
                  ))
                )}
              </div>

              <div className="space-y-3 border-t border-[#F2ECF8] pt-5">
                <h4 className="font-semibold text-[#2D144B]">
                  Inquiry History ({selectedCustomer.inquiries.length})
                </h4>
                {selectedCustomer.inquiries.length === 0 ? (
                  <p className="text-[#68587A]">No inquiries on record.</p>
                ) : (
                  selectedCustomer.inquiries.map((inq) => (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => {
                        setActiveEmail(null);
                        onSelectInquiry(inq);
                      }}
                      className="w-full p-3.5 border border-[#EDE6F5] hover:bg-[#FCFAFE] flex items-center justify-between text-left cursor-pointer"
                    >
                      <div>
                        <p className="font-medium text-[#2D144B]">{inq.service}</p>
                        <p className="text-[11px] text-[#68587A]">
                          {inq.budget} · {INQUIRY_STATUS_LABELS[inq.status]}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] text-[#68587A] tabular-nums">
                        {inq.createdAt?.toDate
                          ? inq.createdAt.toDate().toLocaleDateString()
                          : 'Pending'}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
