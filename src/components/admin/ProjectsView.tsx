import { useEffect, useMemo, useState } from 'react';
import { FolderKanban, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import { SERVICE_OPTIONS } from '../../config/studioConfig';
import { formatCurrency } from '../../lib/validation';
import {
  PROJECT_STATUSES,
  ProjectRecord,
  ProjectStatus,
} from '../../types/admin';
import { ConfirmDialog } from './ConfirmDialog';

interface ProjectsViewProps {
  projects: ProjectRecord[];
  editingProject: ProjectRecord | null;
  openCreateModal: boolean;
  onCloseCreateModal: () => void;
  onSelectProject: (project: ProjectRecord | null) => void;
  onCreateProject: (data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateProject: (
    id: string,
    data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

const EMPTY_FORM = {
  title: '',
  brandName: '',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  service: SERVICE_OPTIONS[1] as string,
  status: 'New' as ProjectStatus,
  deadline: '',
  quotedAmount: '0',
  amountPaid: '0',
  description: '',
  internalNotes: '',
};

export function ProjectsView({
  projects,
  editingProject,
  openCreateModal,
  onCloseCreateModal,
  onSelectProject,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
}: ProjectsViewProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const drawerOpen = openCreateModal || Boolean(editingProject);

  useEffect(() => {
    setFormError(null);
    if (editingProject) {
      setForm({
        title: editingProject.title,
        brandName: editingProject.brandName || '',
        customerName: editingProject.customerName,
        customerEmail: editingProject.customerEmail,
        customerPhone: editingProject.customerPhone || '',
        service: editingProject.service,
        status: editingProject.status,
        deadline: editingProject.deadline || '',
        quotedAmount: String(editingProject.quotedAmount ?? 0),
        amountPaid: String(editingProject.amountPaid ?? 0),
        description: editingProject.description || '',
        internalNotes: editingProject.internalNotes || '',
      });
    } else if (openCreateModal) {
      setForm(EMPTY_FORM);
    }
  }, [editingProject, openCreateModal]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.customerEmail.toLowerCase().includes(q) ||
        (p.brandName || '').toLowerCase().includes(q) ||
        p.service.toLowerCase().includes(q)
      );
    });
  }, [projects, search, statusFilter]);

  const closeDrawer = () => {
    onSelectProject(null);
    onCloseCreateModal();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.title.trim().length < 2) {
      setFormError('Project title must be at least 2 characters.');
      return;
    }
    if (form.customerName.trim().length < 2) {
      setFormError('Customer name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
      setFormError('Please enter a valid customer email.');
      return;
    }

    const quoted = Math.max(0, Number(form.quotedAmount) || 0);
    const paid = Math.max(0, Number(form.amountPaid) || 0);

    setSaving(true);
    try {
      const payload: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'> = {
        title: form.title.trim().slice(0, 140),
        customerName: form.customerName.trim().slice(0, 100),
        customerEmail: form.customerEmail.trim().toLowerCase().slice(0, 160),
        service: form.service.trim().slice(0, 80),
        status: form.status,
        internalNotes: form.internalNotes.slice(0, 4000),
        description: form.description.slice(0, 2500),
        quotedAmount: quoted,
        amountPaid: paid,
      };
      if (form.brandName.trim()) payload.brandName = form.brandName.trim().slice(0, 120);
      if (form.customerPhone.trim()) payload.customerPhone = form.customerPhone.trim().slice(0, 40);
      if (form.deadline.trim()) payload.deadline = form.deadline.trim().slice(0, 20);
      if (editingProject?.sourceInquiryId) {
        payload.sourceInquiryId = editingProject.sourceInquiryId;
      }

      if (editingProject) {
        await onUpdateProject(editingProject.id, payload);
      } else {
        await onCreateProject(payload);
      }
      closeDrawer();
    } catch {
      setFormError('Could not save project. Please verify all fields and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteProject(deleteTarget.id);
      if (editingProject?.id === deleteTarget.id) closeDrawer();
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 aura-fade-in">
      {/* Toolbar */}
      <div className="bg-white border border-[#E4D9F2] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#68587A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects or clients…"
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#DCCFED] bg-[#FCFAFE] focus:bg-white focus:outline-none focus:border-[#2D144B]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#F5F0FA] overflow-x-auto max-w-full">
            {(['All', ...PROJECT_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-[#2D144B] shadow-xs'
                    : 'text-[#68587A] hover:text-[#2D144B]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectProject(null);
            setForm(EMPTY_FORM);
            // Trigger parent open via selecting null handled outside; fallback handled by button in shell
            const event = new CustomEvent('aura-open-new-project');
            window.dispatchEvent(event);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          New Project
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E4D9F2]">
        {filtered.length === 0 ? (
          <div className="p-14 text-center space-y-2">
            <FolderKanban className="w-7 h-7 text-[#9D86C4] mx-auto" />
            <p className="text-sm font-medium text-[#2D144B]">
              {projects.length === 0 ? 'No projects tracked yet' : 'No projects match this filter'}
            </p>
            <p className="text-xs text-[#68587A]">
              Convert an inquiry into a project or click New Project to add your first engagement.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FCFAFE] text-[#68587A] border-b border-[#F2ECF8]">
                <tr>
                  <th className="py-3 px-5 font-medium">Project</th>
                  <th className="py-3 px-4 font-medium">Client</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Deadline</th>
                  <th className="py-3 px-4 font-medium text-right">Paid / Quoted</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECF8]">
                {filtered.map((proj) => (
                  <tr key={proj.id} className="hover:bg-[#F9F6FD] transition-colors">
                    <td
                      className="py-3.5 px-5 cursor-pointer"
                      onClick={() => onSelectProject(proj)}
                    >
                      <p className="font-medium text-[#2D144B]">{proj.title}</p>
                      <p className="text-[11px] text-[#68587A]">{proj.service}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[#3D2E4F]">{proj.customerName}</p>
                      <p className="text-[11px] text-[#68587A]">{proj.brandName || proj.customerEmail}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-xs font-medium ${
                          proj.status === 'Completed'
                            ? 'text-[#16A34A]'
                            : proj.status === 'In Progress' || proj.status === 'Review'
                            ? 'text-[#4F39B8]'
                            : 'text-[#68587A]'
                        }`}
                      >
                        {proj.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#68587A] tabular-nums whitespace-nowrap">
                      {proj.deadline || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-[11px] tabular-nums whitespace-nowrap">
                      <span className="font-medium text-[#2D144B]">
                        {formatCurrency(proj.amountPaid)}
                      </span>
                      <span className="text-[#68587A]"> / {formatCurrency(proj.quotedAmount)}</span>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProject(proj)}
                          className="px-2.5 py-1 border border-[#DCCFED] text-[11px] text-[#2D144B] hover:bg-[#E9E0F5] cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(proj)}
                          aria-label={`Delete project ${proj.title}`}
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

      {/* Create / Edit Project Slide-Over */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#1C0D2E]/50 backdrop-blur-xs aura-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label={editingProject ? 'Edit project' : 'Create project'}
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) closeDrawer();
          }}
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-xl h-full bg-white border-l border-[#DCCFED] shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-[#EDE6F5] bg-[#FCFAFE] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] text-[#68587A]">
                  {editingProject ? editingProject.id : 'New Studio Engagement'}
                </p>
                <h3 className="font-editorial text-3xl text-[#2D144B]">
                  {editingProject ? 'Edit Project' : 'Create Project'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close project drawer"
                className="p-2 text-[#3D2E4F] hover:bg-[#E9E0F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 text-xs">
              {formError && (
                <div className="p-3 border border-red-200 bg-red-50 text-red-800">{formError}</div>
              )}

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">Project Title</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Brand Identity & Packaging"
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Customer Name</label>
                  <input
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Brand Name</label>
                  <input
                    value={form.brandName}
                    onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Customer Email</label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Phone / WhatsApp</label>
                  <input
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Service</label>
                  <select
                    value={form.service}
                    onChange={(e) => setForm({ ...form, service: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] bg-white"
                  >
                    {SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] bg-white"
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F5F0FA] border border-[#DCCFED]">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Quoted Fee (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.quotedAmount}
                    onChange={(e) => setForm({ ...form, quotedAmount: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DCCFED] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Amount Paid (USD)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.amountPaid}
                    onChange={(e) => setForm({ ...form, amountPaid: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-[#DCCFED] tabular-nums"
                  />
                  <p className="text-[10px] text-[#68587A] mt-1">
                    Adds directly to Overview Total Revenue.
                  </p>
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">
                  Project Scope / Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED] resize-y"
                />
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">
                  Internal Studio Notes (private)
                </label>
                <textarea
                  rows={4}
                  value={form.internalNotes}
                  onChange={(e) => setForm({ ...form, internalNotes: e.target.value })}
                  placeholder="Revision feedback, payment dates, print vendor notes…"
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED] resize-y"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#EDE6F5] bg-[#FCFAFE] flex items-center justify-between gap-3">
              {editingProject ? (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(editingProject)}
                  className="text-xs text-red-700 hover:underline cursor-pointer"
                >
                  Delete Project
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="px-4 py-2 border border-[#DCCFED] text-xs font-medium text-[#3D2E4F] hover:bg-[#F5F0FA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project?"
        description={
          deleteTarget
            ? `This permanently deletes "${deleteTarget.title}" and its internal notes and payment record. This action cannot be undone.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
