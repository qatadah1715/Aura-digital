import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Check, ExternalLink, Loader2, LogOut, Save, ShieldCheck } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { sanitizeWhatsappDigits } from '../../lib/validation';
import type { SiteSettingsDoc } from '../../types/admin';

interface SettingsViewProps {
  settings: SiteSettingsDoc;
  user: User;
  onSettingsSaved: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function SettingsView({
  settings,
  user,
  onSettingsSaved,
  onSignOut,
}: SettingsViewProps) {
  const [subTab, setSubTab] = useState<'profile' | 'content' | 'security'>('profile');
  const [draft, setDraft] = useState<SiteSettingsDoc>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedNotice(false);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contactEmail.trim())) {
      setErrorMsg('Please enter a valid contact email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.adminEmail.trim())) {
      setErrorMsg('Please enter a valid admin email.');
      return;
    }

    setSaving(true);
    try {
      const cleanWa = sanitizeWhatsappDigits(draft.whatsappNumber);
      await setDoc(doc(db, 'siteSettings', 'studio'), {
        studioName: draft.studioName.trim().slice(0, 80) || 'AURA DIGITAL',
        displayBrandName: draft.displayBrandName.trim().slice(0, 80) || 'Aura Digital',
        tagline: draft.tagline.trim().slice(0, 160),
        contactEmail: draft.contactEmail.trim().toLowerCase().slice(0, 160),
        adminEmail: draft.adminEmail.trim().toLowerCase().slice(0, 160),
        whatsappNumber: cleanWa.slice(0, 25),
        whatsappMessage: draft.whatsappMessage.trim().slice(0, 500),
        locationNote: draft.locationNote.trim().slice(0, 200),
        responseExpectation: draft.responseExpectation.trim().slice(0, 200),
        heroTitleLine1: draft.heroTitleLine1.trim().slice(0, 80) || 'Make Your Brand',
        heroTitleAccent: draft.heroTitleAccent.trim().slice(0, 80),
        heroSubtitle: draft.heroSubtitle.trim().slice(0, 500),
        aboutHeading: draft.aboutHeading.trim().slice(0, 200),
        aboutBody: draft.aboutBody.trim().slice(0, 800),
        updatedAt: serverTimestamp(),
      });

      try {
        if (cleanWa) {
          window.localStorage.setItem('aura_digital_whatsapp_number', cleanWa);
        } else {
          window.localStorage.removeItem('aura_digital_whatsapp_number');
        }
      } catch {
        // Ignore storage restrictions
      }

      await onSettingsSaved();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2600);
    } catch (error) {
      setErrorMsg('Could not save settings. Please verify your permissions and input lengths.');
      try {
        handleFirestoreError(error, OperationType.WRITE, 'siteSettings/studio');
      } catch {
        // Logged above
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 aura-fade-in">
      <div className="inline-flex items-center gap-1 p-1 bg-[#E9E0F5]">
        {([
          { id: 'profile', label: 'Studio Profile' },
          { id: 'content', label: 'Website Content' },
          { id: 'security', label: 'Security & Account' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              subTab === t.id
                ? 'bg-white text-[#2D144B] shadow-xs'
                : 'text-[#3D2E4F] hover:text-[#2D144B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {savedNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          Settings saved and synced to the live website.
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-900 text-xs">{errorMsg}</div>
      )}

      {subTab === 'security' ? (
        <div className="bg-white border border-[#E4D9F2] p-6 sm:p-8 max-w-2xl space-y-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#4F39B8] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-editorial text-2xl text-[#2D144B]">
                Administrator Authentication
              </h3>
              <p className="text-xs text-[#68587A] mt-1 leading-relaxed">
                This dashboard is secured with verified Google Sign-In and server-enforced Firestore
                security rules. Customer inquiries and project data are never readable by public
                visitors or unauthorized accounts.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#F5F0FA] border border-[#DCCFED] space-y-2 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-[#68587A]">Signed in account</span>
              <span className="font-mono text-[#2D144B]">{user.email}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#68587A]">Email verified</span>
              <span className="font-medium text-[#16A34A]">
                {user.emailVerified ? 'Verified' : 'Unverified'}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-[#68587A]">Auth provider</span>
              <span className="font-medium text-[#2D144B]">Google OAuth 2.0</span>
            </div>
          </div>

          <div className="border-t border-[#F2ECF8] pt-5 space-y-3">
            <h4 className="text-xs font-semibold text-[#2D144B]">Password &amp; Two-Factor Auth</h4>
            <p className="text-xs text-[#68587A] leading-relaxed">
              Because admin sign-in uses Google Authentication, your password and 2-step
              verification are managed directly through your Google Account security console rather
              than stored inside this app.
            </p>
            <a
              href="https://myaccount.google.com/security"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#2D144B] text-[#2D144B] text-xs font-medium hover:bg-[#E9E0F5] transition-colors"
            >
              Manage Google Password &amp; Security
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="border-t border-[#F2ECF8] pt-5 flex items-center justify-between gap-4">
            <p className="text-xs text-[#68587A]">End your current administrator session.</p>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-red-700 text-white text-xs font-medium hover:bg-red-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Secure Logout
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E4D9F2] p-6 sm:p-8 max-w-3xl space-y-6 text-xs"
        >
          {subTab === 'profile' ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Studio Legal / Full Name</label>
                  <input
                    value={draft.studioName}
                    onChange={(e) => setDraft({ ...draft, studioName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">Header Wordmark</label>
                  <input
                    value={draft.displayBrandName}
                    onChange={(e) => setDraft({ ...draft, displayBrandName: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">Brand Tagline</label>
                <input
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Public Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={draft.contactEmail}
                    onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Admin Notification Email
                  </label>
                  <input
                    type="email"
                    required
                    value={draft.adminEmail}
                    onChange={(e) => setDraft({ ...draft, adminEmail: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    WhatsApp Contact Number
                  </label>
                  <input
                    type="tel"
                    value={draft.whatsappNumber}
                    onChange={(e) => setDraft({ ...draft, whatsappNumber: e.target.value })}
                    placeholder="Digits only, e.g. 447700900123"
                    className="w-full px-3 py-2 text-sm font-mono border border-[#DCCFED]"
                  />
                  <p className="text-[11px] text-[#68587A] mt-1">
                    Syncs directly to the live website’s Contact section &amp; floating button.
                  </p>
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Response Time Note
                  </label>
                  <input
                    value={draft.responseExpectation}
                    onChange={(e) => setDraft({ ...draft, responseExpectation: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">
                  Default WhatsApp Greeting Message
                </label>
                <textarea
                  rows={2}
                  value={draft.whatsappMessage}
                  onChange={(e) => setDraft({ ...draft, whatsappMessage: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED] resize-y"
                />
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">
                  Location / Remote Studio Note
                </label>
                <input
                  value={draft.locationNote}
                  onChange={(e) => setDraft({ ...draft, locationNote: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                />
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Hero Headline (Line 1)
                  </label>
                  <input
                    value={draft.heroTitleLine1}
                    onChange={(e) => setDraft({ ...draft, heroTitleLine1: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    Hero Accent Word (Line 2)
                  </label>
                  <input
                    value={draft.heroTitleAccent}
                    onChange={(e) => setDraft({ ...draft, heroTitleAccent: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-[#2D144B] mb-1.5">Hero Introduction</label>
                <textarea
                  rows={3}
                  value={draft.heroSubtitle}
                  onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-[#DCCFED] resize-y"
                />
              </div>

              <div className="border-t border-[#F2ECF8] pt-5 space-y-4">
                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    About Section Heading
                  </label>
                  <input
                    value={draft.aboutHeading}
                    onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[#2D144B] mb-1.5">
                    About Section Intro Copy
                  </label>
                  <textarea
                    rows={4}
                    value={draft.aboutBody}
                    onChange={(e) => setDraft({ ...draft, aboutBody: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] resize-y"
                  />
                </div>
              </div>
            </>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save Settings
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
