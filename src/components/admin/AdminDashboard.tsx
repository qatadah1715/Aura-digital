import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { STUDIO_CONFIG } from '../../config/studioConfig';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../../lib/firebase';
import { generateProjectId } from '../../lib/validation';
import type {
  InquiryRecord,
  InquiryStatus,
  ProjectRecord,
  SiteSettingsDoc,
} from '../../types/admin';
import { CustomersView } from './CustomersView';
import { InquiriesView } from './InquiriesView';
import { OverviewView } from './OverviewView';
import { ProjectsView } from './ProjectsView';
import { ServicesPricingView } from './ServicesPricingView';
import { SettingsView } from './SettingsView';

type AdminTab =
  | 'overview'
  | 'inquiries'
  | 'projects'
  | 'services'
  | 'customers'
  | 'settings';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inquiries', label: 'Inquiries', icon: Inbox },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'services', label: 'Services & Pricing', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AdminDashboardProps {
  settings: SiteSettingsDoc;
  onRefreshSiteContent: () => Promise<void>;
  onExit: () => void;
}

export function AdminDashboard({
  settings,
  onRefreshSiteContent,
  onExit,
}: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAllowlistedAdmin, setIsAllowlistedAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [openCreateProject, setOpenCreateProject] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser && currentUser.emailVerified) {
        const isPrimary =
          currentUser.email?.toLowerCase() === STUDIO_CONFIG.ownerEmail.toLowerCase();
        if (isPrimary) {
          setIsAllowlistedAdmin(true);
        } else {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAllowlistedAdmin(adminDoc.exists());
          } catch {
            setIsAllowlistedAdmin(false);
          }
        }
      } else {
        setIsAllowlistedAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleNewEvent = () => {
      setActiveTab('projects');
      setEditingProject(null);
      setOpenCreateProject(true);
    };
    window.addEventListener('aura-open-new-project', handleNewEvent);
    return () => window.removeEventListener('aura-open-new-project', handleNewEvent);
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAllowlistedAdmin) {
      setInquiries([]);
      setProjects([]);
      return;
    }

    setLoadingData(true);
    setBannerError(null);

    const inquiriesQuery = query(
      collection(db, 'inquiries'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const projectsQuery = query(
      collection(db, 'projects'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubInquiries = onSnapshot(
      inquiriesQuery,
      (snap) => {
        const rows: InquiryRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            email: String(data.email || ''),
            phone: data.phone ? String(data.phone) : undefined,
            brandName: data.brandName ? String(data.brandName) : undefined,
            service: String(data.service || ''),
            budget: String(data.budget || ''),
            description: String(data.description || ''),
            status: (data.status as InquiryStatus) || 'new',
            sourcePackage: data.sourcePackage ? String(data.sourcePackage) : undefined,
            referenceFileName: data.referenceFileName ? String(data.referenceFileName) : undefined,
            referenceFileType: data.referenceFileType ? String(data.referenceFileType) : undefined,
            referenceFileData: data.referenceFileData ? String(data.referenceFileData) : undefined,
            convertedProjectId: data.convertedProjectId
              ? String(data.convertedProjectId)
              : undefined,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setInquiries(rows);
        setSelectedInquiry((prev) => (prev ? rows.find((r) => r.id === prev.id) || null : null));
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        setBannerError('Unable to load inquiries from Firestore.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'inquiries');
        } catch {
          // Handled cleanly in banner
        }
      }
    );

    const unsubProjects = onSnapshot(
      projectsQuery,
      (snap) => {
        const rows: ProjectRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            brandName: data.brandName ? String(data.brandName) : undefined,
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            customerPhone: data.customerPhone ? String(data.customerPhone) : undefined,
            service: String(data.service || ''),
            status: (data.status as ProjectRecord['status']) || 'New',
            deadline: data.deadline ? String(data.deadline) : undefined,
            internalNotes: String(data.internalNotes || ''),
            description: String(data.description || ''),
            quotedAmount: Number(data.quotedAmount) || 0,
            amountPaid: Number(data.amountPaid) || 0,
            sourceInquiryId: data.sourceInquiryId ? String(data.sourceInquiryId) : undefined,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        setProjects(rows);
      },
      (error) => {
        setBannerError('Unable to load projects from Firestore.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'projects');
        } catch {
          // Handled cleanly
        }
      }
    );

    return () => {
      unsubInquiries();
      unsubProjects();
    };
  }, [authReady, user, isAllowlistedAdmin]);

  const flashNotice = (msg: string) => {
    setBannerSuccess(msg);
    setTimeout(() => setBannerSuccess(null), 2600);
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError('Google sign-in was cancelled or blocked. Please try again.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setBannerError('Could not update inquiry status.');
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'inquiries', id));
      flashNotice('Inquiry deleted.');
    } catch (error) {
      setBannerError('Could not delete inquiry.');
      handleFirestoreError(error, OperationType.DELETE, `inquiries/${id}`);
    }
  };

  const handleConvertToProject = async (inquiry: InquiryRecord) => {
    const projectId = generateProjectId();
    try {
      const payload: Record<string, unknown> = {
        title: `${inquiry.brandName || inquiry.name} — ${inquiry.service}`.slice(0, 140),
        customerName: inquiry.name,
        customerEmail: inquiry.email,
        service: inquiry.service,
        status: 'New',
        internalNotes: `Converted from inquiry ${inquiry.id} (Estimated budget: ${inquiry.budget}).`,
        description: inquiry.description,
        quotedAmount: 0,
        amountPaid: 0,
        sourceInquiryId: inquiry.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (inquiry.brandName) payload.brandName = inquiry.brandName;
      if (inquiry.phone) payload.customerPhone = inquiry.phone;

      await setDoc(doc(db, 'projects', projectId), payload);
      await updateDoc(doc(db, 'inquiries', inquiry.id), {
        status: 'converted',
        convertedProjectId: projectId,
        updatedAt: serverTimestamp(),
      });
      setSelectedInquiry(null);
      setActiveTab('projects');
      flashNotice(`Converted inquiry to project ${projectId}.`);
    } catch (error) {
      setBannerError('Could not convert inquiry to project.');
      try {
        handleFirestoreError(error, OperationType.WRITE, `projects/${projectId}`);
      } catch {
        // Logged above
      }
    }
  };

  const handleCreateProject = async (
    data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const projectId = generateProjectId();
    await setDoc(doc(db, 'projects', projectId), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    flashNotice(`Project ${projectId} created.`);
  };

  const handleUpdateProject = async (
    id: string,
    data: Omit<ProjectRecord, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    await updateDoc(doc(db, 'projects', id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
    flashNotice('Project updated.');
  };

  const handleDeleteProject = async (id: string) => {
    await deleteDoc(doc(db, 'projects', id));
    flashNotice('Project deleted.');
  };

  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)!;
  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F0FA] flex items-center justify-center p-6">
        <div className="flex items-center gap-2 text-sm text-[#3D2E4F]">
          <Loader2 className="w-4 h-4 animate-spin text-[#4F39B8]" />
          Verifying administrator session…
        </div>
      </div>
    );
  }

  // Unauthenticated or Unauthorized Gate
  if (!user || !isAllowlistedAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#E4D7F5] via-[#EFE7FA] to-[#F7F3FB] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-[#DCCFED] shadow-xl p-8 sm:p-10 space-y-6">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-full bg-[#E9E0F5] text-[#2D144B] flex items-center justify-center mx-auto mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <p className="font-editorial text-3xl text-[#2D144B]">{settings.displayBrandName}</p>
            <h1 className="text-sm font-semibold text-[#3D2E4F]">Admin Studio Login</h1>
            <p className="text-xs text-[#68587A] leading-relaxed pt-1">
              {!user
                ? 'Sign in with your verified administrator Google account to manage inquiries, projects, customers, services, and studio settings.'
                : `Signed in as ${user.email}, which is not authorized to access this studio dashboard.`}
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-800 text-center">
              {authError}
            </div>
          )}

          <div className="space-y-3">
            {!user ? (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleSignIn}
                className="w-full py-3 rounded-full bg-[#4F39B8] text-white text-sm font-medium hover:bg-[#2D144B] disabled:opacity-60 transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                {signingIn && <Loader2 className="w-4 h-4 animate-spin" />}
                Sign In with Google
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-3 rounded-full bg-[#2D144B] text-white text-sm font-medium hover:bg-[#4B2378] transition-colors cursor-pointer"
              >
                Switch Google Account
              </button>
            )}

            <button
              type="button"
              onClick={onExit}
              className="w-full py-2.5 text-xs font-medium text-[#68587A] hover:text-[#2D144B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Live Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#2D144B] text-[#E9E0F5]">
      <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between gap-2">
        <div>
          <p className="font-editorial text-2xl text-white leading-none">
            {settings.displayBrandName}
          </p>
          <p className="text-[11px] text-[#C7B6DE] mt-1">Agency Dashboard</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-[#E9E0F5] hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#E9E0F5] text-[#2D144B]'
                  : 'text-[#E9E0F5]/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.id === 'inquiries' && newInquiryCount > 0 && (
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                    active ? 'bg-[#2D144B] text-white' : 'bg-[#4F39B8] text-white'
                  }`}
                >
                  {newInquiryCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="px-2 pb-2">
          <p className="text-[11px] font-medium text-white truncate">{user.displayName || 'Admin'}</p>
          <p className="text-[10px] text-[#C7B6DE] truncate">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E9E0F5] hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          View Live Website
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[#E9E0F5]/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F3FB] text-[#1C0D2E] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1C0D2E]/60 backdrop-blur-xs flex aura-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <aside className="w-[260px] h-full shadow-2xl">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb + 1 Primary Action */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E4D9F2] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 text-[#2D144B] hover:bg-[#E9E0F5] rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs text-[#68587A] truncate whitespace-nowrap">
              <span>Admin</span>
              <span className="mx-2">/</span>
              <span className="text-sm font-semibold text-[#2D144B]">{activeNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExit}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#DCCFED] text-xs font-medium text-[#2D144B] hover:bg-[#E9E0F5] transition-colors cursor-pointer whitespace-nowrap"
            >
              Live Website
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('projects');
                setEditingProject(null);
                setOpenCreateProject(true);
              }}
              className="px-4 py-2 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] transition-colors cursor-pointer whitespace-nowrap"
            >
              New Project
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-5">
          {bannerSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
              {bannerSuccess}
            </div>
          )}
          {bannerError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs flex items-center justify-between gap-2">
              <span>{bannerError}</span>
              <button
                type="button"
                onClick={() => setBannerError(null)}
                className="underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {loadingData ? (
            <div className="py-20 flex items-center justify-center gap-2 text-sm text-[#68587A]">
              <Loader2 className="w-4 h-4 animate-spin text-[#4F39B8]" />
              Syncing live studio database…
            </div>
          ) : activeTab === 'overview' ? (
            <OverviewView
              inquiries={inquiries}
              projects={projects}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onSelectInquiry={(inq) => {
                setActiveTab('inquiries');
                setSelectedInquiry(inq);
              }}
              onSelectProject={(proj) => {
                setActiveTab('projects');
                setEditingProject(proj);
              }}
              onCreateProject={() => {
                setActiveTab('projects');
                setEditingProject(null);
                setOpenCreateProject(true);
              }}
            />
          ) : activeTab === 'inquiries' ? (
            <InquiriesView
              inquiries={inquiries}
              selectedInquiry={selectedInquiry}
              onSelectInquiry={setSelectedInquiry}
              onUpdateStatus={handleUpdateInquiryStatus}
              onConvertToProject={handleConvertToProject}
              onDeleteInquiry={handleDeleteInquiry}
            />
          ) : activeTab === 'projects' ? (
            <ProjectsView
              projects={projects}
              editingProject={editingProject}
              openCreateModal={openCreateProject}
              onCloseCreateModal={() => setOpenCreateProject(false)}
              onSelectProject={setEditingProject}
              onCreateProject={handleCreateProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
            />
          ) : activeTab === 'services' ? (
            <ServicesPricingView onContentUpdated={onRefreshSiteContent} />
          ) : activeTab === 'customers' ? (
            <CustomersView
              inquiries={inquiries}
              projects={projects}
              onSelectInquiry={(inq) => {
                setActiveTab('inquiries');
                setSelectedInquiry(inq);
              }}
              onSelectProject={(proj) => {
                setActiveTab('projects');
                setEditingProject(proj);
              }}
            />
          ) : (
            <SettingsView
              settings={settings}
              user={user}
              onSettingsSaved={onRefreshSiteContent}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>
    </div>
  );
}
