import { useEffect, useState } from 'react';
import { ExternalLink, MessageCircle, Settings2, X } from 'lucide-react';
import { STUDIO_CONFIG } from '../config/studioConfig';
import { buildWhatsappUrl, sanitizeWhatsappDigits } from '../lib/validation';

const STORAGE_KEY = 'aura_digital_whatsapp_number';

interface FloatingWhatsappProps {
  defaultNumber?: string;
  defaultMessage?: string;
}

export function FloatingWhatsapp({
  defaultNumber,
  defaultMessage,
}: FloatingWhatsappProps) {
  const fallbackNumber = defaultNumber ?? STUDIO_CONFIG.defaultWhatsappNumber;
  const fallbackMessage = defaultMessage ?? STUDIO_CONFIG.defaultWhatsappMessage;

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [number, setNumber] = useState<string>(fallbackNumber);
  const [draftNumber, setDraftNumber] = useState<string>(fallbackNumber);
  const [draftMessage, setDraftMessage] = useState<string>(fallbackMessage);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setNumber(saved);
        setDraftNumber(saved);
      } else {
        setNumber(fallbackNumber);
        setDraftNumber(fallbackNumber);
      }
    } catch {
      setNumber(fallbackNumber);
      setDraftNumber(fallbackNumber);
    }
  }, [fallbackNumber]);

  useEffect(() => {
    setDraftMessage(fallbackMessage);
  }, [fallbackMessage]);

  const cleanSaved = sanitizeWhatsappDigits(number);
  const hasNumber = cleanSaved.length >= 7;

  const handleSaveNumber = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizeWhatsappDigits(draftNumber);
    setNumber(cleaned);
    try {
      if (cleaned) {
        window.localStorage.setItem(STORAGE_KEY, cleaned);
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
    setEditing(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {open && (
        <div
          className="mb-3 w-[310px] sm:w-[340px] bg-white border border-[#DCCFED] shadow-2xl overflow-hidden aura-modal-in"
          role="dialog"
          aria-label="WhatsApp contact options"
        >
          <div className="bg-[#2D144B] text-white px-5 py-4 flex items-start justify-between gap-4">
            <div>
              <p className="font-editorial text-xl leading-tight">Chat on WhatsApp</p>
              <p className="text-[11px] text-[#E9E0F5] mt-0.5">
                {hasNumber
                  ? `Connected to +${cleanSaved}`
                  : 'Add your WhatsApp number to enable direct chat'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp panel"
              className="p-1 text-[#E9E0F5] hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {editing || !hasNumber ? (
              <form onSubmit={handleSaveNumber} className="space-y-3">
                <div>
                  <label
                    htmlFor="wa-number-input"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    WhatsApp Number (international, digits only)
                  </label>
                  <input
                    id="wa-number-input"
                    type="tel"
                    value={draftNumber}
                    onChange={(e) => setDraftNumber(e.target.value)}
                    placeholder="e.g. 447700900123"
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E]"
                  />
                  <p className="text-[11px] text-[#68587A] mt-1">
                    Editable preview stored locally. Set permanently in{' '}
                    <span className="font-mono text-[10px]">src/config/studioConfig.ts</span>.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-[#2D144B] text-white text-xs font-medium hover:bg-[#4B2378] transition-colors cursor-pointer"
                  >
                    Save Number
                  </button>
                  {hasNumber && (
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="px-3 py-2 border border-[#DCCFED] text-xs text-[#3D2E4F] hover:bg-[#F5F0FA] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="wa-message-input"
                    className="block text-xs font-medium text-[#2D144B] mb-1.5"
                  >
                    Your message
                  </label>
                  <textarea
                    id="wa-message-input"
                    rows={3}
                    value={draftMessage}
                    onChange={(e) => setDraftMessage(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#DCCFED] focus:outline-none focus:border-[#2D144B] text-[#1C0D2E] resize-none"
                  />
                </div>
                <a
                  href={buildWhatsappUrl(cleanSaved, draftMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2D144B] text-white text-sm font-medium hover:bg-[#4B2378] transition-colors"
                >
                  Open WhatsApp
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setDraftNumber(number);
                    setEditing(true);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1 text-[11px] text-[#68587A] hover:text-[#2D144B] cursor-pointer"
                >
                  <Settings2 className="w-3 h-3" />
                  Customize phone number
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open WhatsApp contact"
        aria-expanded={open}
        className="w-13 h-13 rounded-full bg-[#2D144B] text-white shadow-lg hover:bg-[#4B2378] hover:scale-[1.04] active:scale-[0.98] transition-all duration-200 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D144B]"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
}
