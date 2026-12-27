import { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { Check, Loader2, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import {
  BUDGET_OPTIONS,
  PRICING_PACKAGES,
  SERVICE_OPTIONS,
  STUDIO_SERVICES,
} from '../../config/studioConfig';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { slugifyId } from '../../lib/validation';
import type { StudioPackageDoc, StudioServiceDoc } from '../../types/admin';
import { ConfirmDialog } from './ConfirmDialog';

interface ServicesPricingViewProps {
  onContentUpdated: () => Promise<void>;
}

export function ServicesPricingView({ onContentUpdated }: ServicesPricingViewProps) {
  const [subTab, setSubTab] = useState<'services' | 'packages'>('services');
  const [services, setServices] = useState<StudioServiceDoc[]>([]);
  const [packages, setPackages] = useState<StudioPackageDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'service' | 'package';
    id: string;
    name: string;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [sSnap, pSnap] = await Promise.all([
        getDocs(query(collection(db, 'studioServices'), orderBy('sortOrder', 'asc'), limit(20))),
        getDocs(query(collection(db, 'studioPackages'), orderBy('sortOrder', 'asc'), limit(20))),
      ]);
      setServices(
        sSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudioServiceDoc, 'id'>),
        }))
      );
      setPackages(
        pSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudioPackageDoc, 'id'>),
        }))
      );
    } catch (error) {
      setErrorMsg('Unable to load services & pricing catalog.');
      try {
        handleFirestoreError(error, OperationType.LIST, 'studioServices');
      } catch {
        // Logged above
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  const flashSuccess = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2600);
  };

  const handleInitializeDefaults = async () => {
    setInitializing(true);
    setErrorMsg(null);
    try {
      await Promise.all([
        ...STUDIO_SERVICES.map((svc, idx) =>
          setDoc(doc(db, 'studioServices', slugifyId(svc.title, `svc-${idx}`)), {
            index: svc.index,
            title: svc.title,
            summary: svc.summary,
            deliverables: svc.deliverables,
            timeline: svc.timeline,
            span: svc.span,
            accentSurface: svc.accentSurface,
            sortOrder: idx + 1,
            updatedAt: serverTimestamp(),
          })
        ),
        ...PRICING_PACKAGES.map((pkg, idx) =>
          setDoc(doc(db, 'studioPackages', slugifyId(pkg.id, `pkg-${idx}`)), {
            name: pkg.name,
            subtitle: pkg.subtitle,
            price: pkg.price,
            priceNote: pkg.priceNote,
            timeline: pkg.timeline,
            revisions: pkg.revisions,
            featured: pkg.featured,
            serviceMap: pkg.serviceMap,
            budgetMap: pkg.budgetMap,
            features: pkg.features,
            sortOrder: idx + 1,
            updatedAt: serverTimestamp(),
          })
        ),
      ]);
      await loadCatalog();
      await onContentUpdated();
      flashSuccess('Current website services & packages loaded into Firestore.');
    } catch (error) {
      setErrorMsg('Failed to initialize catalog defaults.');
      try {
        handleFirestoreError(error, OperationType.WRITE, 'studioServices');
      } catch {
        // Logged above
      }
    } finally {
      setInitializing(false);
    }
  };

  const handleSaveService = async (svc: StudioServiceDoc) => {
    setSavingId(svc.id);
    setErrorMsg(null);
    try {
      await setDoc(doc(db, 'studioServices', svc.id), {
        index: svc.index.trim().slice(0, 10) || '01',
        title: svc.title.trim().slice(0, 80),
        summary: svc.summary.trim().slice(0, 800),
        deliverables: svc.deliverables
          .map((d) => d.trim())
          .filter(Boolean)
          .slice(0, 12),
        timeline: svc.timeline.trim().slice(0, 60) || 'TBD',
        span: svc.span === 'wide' ? 'wide' : 'standard',
        accentSurface: svc.accentSurface === 'mist' ? 'mist' : 'white',
        sortOrder: Number(svc.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      });
      await onContentUpdated();
      flashSuccess(`Saved "${svc.title}" — live website updated.`);
    } catch (error) {
      setErrorMsg(`Could not save "${svc.title}".`);
      try {
        handleFirestoreError(error, OperationType.WRITE, `studioServices/${svc.id}`);
      } catch {
        // Logged above
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleSavePackage = async (pkg: StudioPackageDoc) => {
    setSavingId(pkg.id);
    setErrorMsg(null);
    try {
      await setDoc(doc(db, 'studioPackages', pkg.id), {
        name: pkg.name.trim().slice(0, 80),
        subtitle: pkg.subtitle.trim().slice(0, 300),
        price: pkg.price.trim().slice(0, 30) || '$0',
        priceNote: pkg.priceNote.trim().slice(0, 120),
        timeline: pkg.timeline.trim().slice(0, 60) || 'TBD',
        revisions: pkg.revisions.trim().slice(0, 60) || '2 revision rounds',
        featured: Boolean(pkg.featured),
        serviceMap: pkg.serviceMap.trim().slice(0, 80) || SERVICE_OPTIONS[0],
        budgetMap: pkg.budgetMap.trim().slice(0, 40) || BUDGET_OPTIONS[0],
        features: pkg.features
          .map((f) => f.trim())
          .filter(Boolean)
          .slice(0, 15),
        sortOrder: Number(pkg.sortOrder) || 0,
        updatedAt: serverTimestamp(),
      });
      await onContentUpdated();
      flashSuccess(`Saved "${pkg.name}" — live website updated.`);
    } catch (error) {
      setErrorMsg(`Could not save "${pkg.name}".`);
      try {
        handleFirestoreError(error, OperationType.WRITE, `studioPackages/${pkg.id}`);
      } catch {
        // Logged above
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleAddBlankPackage = () => {
    const newId = `pkg-${Date.now().toString(36)}`;
    setPackages((prev) => [
      ...prev,
      {
        id: newId,
        name: 'New Package',
        subtitle: 'Describe who this package is built for.',
        price: '$500',
        priceNote: 'Starting rate',
        timeline: '7–10 business days',
        revisions: '2 revision rounds',
        featured: false,
        serviceMap: SERVICE_OPTIONS[1],
        budgetMap: BUDGET_OPTIONS[1],
        features: ['Core brand deliverable'],
        sortOrder: prev.length + 1,
      },
    ]);
    setSubTab('packages');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      const colName = deleteTarget.type === 'service' ? 'studioServices' : 'studioPackages';
      await deleteDoc(doc(db, colName, deleteTarget.id));
      if (deleteTarget.type === 'service') {
        setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      } else {
        setPackages((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      }
      await onContentUpdated();
      setDeleteTarget(null);
      flashSuccess(`Deleted "${deleteTarget.name}".`);
    } catch (error) {
      setErrorMsg('Could not delete record.');
      try {
        handleFirestoreError(error, OperationType.DELETE, deleteTarget.id);
      } catch {
        // Logged above
      }
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex items-center justify-center gap-2 text-sm text-[#68587A]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading services &amp; pricing…
      </div>
    );
  }

  return (
    <div className="space-y-6 aura-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#E9E0F5]">
          <button
            type="button"
            onClick={() => setSubTab('services')}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              subTab === 'services'
                ? 'bg-white text-[#2D144B] shadow-xs'
                : 'text-[#3D2E4F] hover:text-[#2D144B]'
            }`}
          >
            Services ({services.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('packages')}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              subTab === 'packages'
                ? 'bg-white text-[#2D144B] shadow-xs'
                : 'text-[#3D2E4F] hover:text-[#2D144B]'
            }`}
          >
            Pricing Packages ({packages.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {subTab === 'packages' && packages.length > 0 && (
            <button
              type="button"
              onClick={handleAddBlankPackage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D144B] text-[#2D144B] text-xs font-medium hover:bg-[#E9E0F5] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Package
            </button>
          )}
          <button
            type="button"
            disabled={initializing}
            onClick={handleInitializeDefaults}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2D144B] text-white text-xs font-medium hover:bg-[#4B2378] cursor-pointer disabled:opacity-60"
          >
            {initializing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            {services.length === 0 && packages.length === 0
              ? 'Load Website Defaults'
              : 'Reset to Defaults'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          {feedback}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs">{errorMsg}</div>
      )}

      {services.length === 0 && packages.length === 0 ? (
        <div className="bg-white border border-[#E4D9F2] p-12 text-center space-y-4">
          <h3 className="font-editorial text-3xl text-[#2D144B]">
            Your catalog is currently using built-in defaults
          </h3>
          <p className="text-sm text-[#68587A] max-w-lg mx-auto leading-relaxed">
            Click <strong>Load Website Defaults</strong> to import Logo Design, Brand Identity Kits,
            Social Media Design, Marketing &amp; Packaging Design, and your three pricing packages
            into Firestore so you can edit them live.
          </p>
        </div>
      ) : subTab === 'services' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {services.map((svc, idx) => (
            <div key={svc.id} className="bg-white border border-[#E4D9F2] p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F2ECF8]">
                <span className="font-mono text-[#68587A]">{svc.index}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'service', id: svc.id, name: svc.title })
                    }
                    className="p-1.5 text-[#68587A] hover:text-red-700 cursor-pointer"
                    aria-label={`Delete ${svc.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={savingId === svc.id}
                    onClick={() => handleSaveService(svc)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#4F39B8] text-white font-medium hover:bg-[#2D144B] disabled:opacity-60 cursor-pointer"
                  >
                    {savingId === svc.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Save className="w-3 h-3" />
                    )}
                    Save
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-medium text-[#2D144B] mb-1">Service Title</label>
                  <input
                    value={svc.title}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx] = { ...svc, title: e.target.value };
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1">Timeline</label>
                  <input
                    value={svc.timeline}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx] = { ...svc, timeline: e.target.value };
                      setServices(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1">Description</label>
                <textarea
                  rows={3}
                  value={svc.summary}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, summary: e.target.value };
                    setServices(next);
                  }}
                  className="w-full px-3 py-2 border border-[#DCCFED] text-sm resize-y"
                />
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={4}
                  value={svc.deliverables.join('\n')}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, deliverables: e.target.value.split('\n') };
                    setServices(next);
                  }}
                  className="w-full px-3 py-2 border border-[#DCCFED] text-xs font-mono resize-y"
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {packages.map((pkg, idx) => (
            <div key={pkg.id} className="bg-white border border-[#E4D9F2] p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F2ECF8]">
                <label className="inline-flex items-center gap-1.5 text-[#3D2E4F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkg.featured}
                    onChange={(e) => {
                      const next = [...packages];
                      next[idx] = { ...pkg, featured: e.target.checked };
                      setPackages(next);
                    }}
                  />
                  Featured
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'package', id: pkg.id, name: pkg.name })
                    }
                    className="p-1.5 text-[#68587A] hover:text-red-700 cursor-pointer"
                    aria-label={`Delete ${pkg.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={savingId === pkg.id}
                    onClick={() => handleSavePackage(pkg)}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#4F39B8] text-white font-medium hover:bg-[#2D144B] disabled:opacity-60 cursor-pointer"
                  >
                    {savingId === pkg.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Save className="w-3 h-3" />
                    )}
                    Save
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1">Package Name</label>
                  <input
                    value={pkg.name}
                    onChange={(e) => {
                      const next = [...packages];
                      next[idx] = { ...pkg, name: e.target.value };
                      setPackages(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-sm"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1">Price</label>
                  <input
                    value={pkg.price}
                    onChange={(e) => {
                      const next = [...packages];
                      next[idx] = { ...pkg, price: e.target.value };
                      setPackages(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-sm font-mono tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1">Subtitle</label>
                <input
                  value={pkg.subtitle}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, subtitle: e.target.value };
                    setPackages(next);
                  }}
                  className="w-full px-3 py-2 border border-[#DCCFED] text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1">Timeline</label>
                  <input
                    value={pkg.timeline}
                    onChange={(e) => {
                      const next = [...packages];
                      next[idx] = { ...pkg, timeline: e.target.value };
                      setPackages(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-xs"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1">Revisions</label>
                  <input
                    value={pkg.revisions}
                    onChange={(e) => {
                      const next = [...packages];
                      next[idx] = { ...pkg, revisions: e.target.value };
                      setPackages(next);
                    }}
                    className="w-full px-3 py-2 border border-[#DCCFED] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1">
                  Features (one per line)
                </label>
                <textarea
                  rows={5}
                  value={pkg.features.join('\n')}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, features: e.target.value.split('\n') };
                    setPackages(next);
                  }}
                  className="w-full px-3 py-2 border border-[#DCCFED] text-xs font-mono resize-y"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type}?`}
        description={
          deleteTarget
            ? `This removes "${deleteTarget.name}" from Firestore and the live website catalog.`
            : ''
        }
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
