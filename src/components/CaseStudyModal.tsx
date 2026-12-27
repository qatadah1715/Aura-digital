import { useEffect, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import type { ConceptBrandCaseStudy } from '../data/portfolioData';
import type { ServiceOption } from '../config/studioConfig';
import { BrandLogoLockup } from './BrandLogos';

interface CaseStudyModalProps {
  brand: ConceptBrandCaseStudy | null;
  onClose: () => void;
  onStartSimilar: (service: ServiceOption, sourceLabel: string) => void;
}

type ModalTab = 'overview' | 'identity' | 'packaging' | 'marketing';

const TAB_ITEMS: { id: ModalTab; label: string }[] = [
  { id: 'overview', label: 'Overview & Logo' },
  { id: 'identity', label: 'Colours & Type' },
  { id: 'packaging', label: 'Packaging & Print' },
  { id: 'marketing', label: 'Marketing & Social' },
];

export function CaseStudyModal({ brand, onClose, onStartSimilar }: CaseStudyModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const [logoSurface, setLogoSurface] = useState<'light' | 'tint' | 'dark'>('light');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    setActiveTab('overview');
    setLogoSurface('light');
    setCopiedHex(null);
  }, [brand?.id]);

  useEffect(() => {
    if (!brand) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [brand, onClose]);

  if (!brand) return null;

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1600);
    } catch {
      setCopiedHex(hex);
      setTimeout(() => setCopiedHex(null), 1600);
    }
  };

  const logoBg =
    logoSurface === 'dark'
      ? brand.themeInk
      : logoSurface === 'tint'
      ? brand.themeSurface
      : '#FFFFFF';
  const logoColor = logoSurface === 'dark' ? '#F6F1FC' : brand.themeInk;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 md:p-6 bg-[#1C0D2E]/70 backdrop-blur-xs aura-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-screen sm:max-h-[92vh] bg-white overflow-hidden flex flex-col border border-[#DCCFED] shadow-2xl aura-modal-in">
        {/* Top Modal Header */}
        <div className="flex items-start justify-between gap-6 px-6 md:px-10 py-6 border-b border-[#EDE6F5] bg-[#FCFAFE]">
          <div>
            <p className="text-xs text-[#68587A] mb-1.5">
              Concept Project <span aria-hidden="true">·</span> {brand.industry}{' '}
              <span aria-hidden="true">·</span> {brand.year}
            </p>
            <h2
              id="case-study-title"
              className="font-editorial text-3xl md:text-4xl text-[#2D144B] leading-tight"
            >
              {brand.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="p-2.5 text-[#3D2E4F] hover:text-[#2D144B] hover:bg-[#E9E0F5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Tab Navigation */}
        <div className="px-6 md:px-10 border-b border-[#EDE6F5] bg-white overflow-x-auto">
          <div className="flex items-center gap-6 min-w-max" role="tablist">
            {TAB_ITEMS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3.5 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#2D144B] text-[#2D144B]'
                      : 'border-transparent text-[#68587A] hover:text-[#2D144B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Case Study Content */}
        <div className="flex-1 overflow-y-auto px-6 md:px-10 py-8 space-y-10">
          {activeTab === 'overview' && (
            <div className="space-y-8 aura-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-7 bg-[#F5F0FA] overflow-hidden">
                  <img
                    src={brand.heroImage}
                    alt={brand.heroAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full min-h-[260px] object-cover"
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div>
                    <p className="font-editorial italic text-2xl text-[#2D144B] mb-3">
                      “{brand.tagline}”
                    </p>
                    <p className="text-sm leading-relaxed text-[#3D2E4F]">{brand.summary}</p>
                  </div>
                  <div className="border-t border-[#EDE6F5] pt-5 space-y-4">
                    <div>
                      <h3 className="font-sans text-xs font-semibold text-[#2D144B] mb-1">
                        Concept Brief
                      </h3>
                      <p className="text-sm leading-relaxed text-[#68587A]">{brand.challenge}</p>
                    </div>
                    <div>
                      <h3 className="font-sans text-xs font-semibold text-[#2D144B] mb-1">
                        Creative Direction
                      </h3>
                      <p className="text-sm leading-relaxed text-[#68587A]">{brand.solution}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Logo Surface Switcher */}
              <div className="border-t border-[#EDE6F5] pt-8">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <h3 className="font-editorial text-2xl text-[#2D144B]">
                      Logo Lockup Exploration
                    </h3>
                    <p className="text-xs text-[#68587A] mt-0.5">
                      Toggle surface contrast to preview monochrome, tinted, and inverted usage.
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 p-1 bg-[#F5F0FA]">
                    {(['light', 'tint', 'dark'] as const).map((surface) => (
                      <button
                        key={surface}
                        type="button"
                        onClick={() => setLogoSurface(surface)}
                        className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          logoSurface === surface
                            ? 'bg-white text-[#2D144B] shadow-xs'
                            : 'text-[#68587A] hover:text-[#2D144B]'
                        }`}
                      >
                        {surface}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  className="border border-[#EDE6F5] py-16 px-8 flex items-center justify-center transition-colors duration-200"
                  style={{ backgroundColor: logoBg }}
                >
                  <BrandLogoLockup
                    brandId={brand.id}
                    color={logoColor}
                    size="lg"
                    showTagline
                  />
                </div>
              </div>

              {/* Deliverables list */}
              <div className="border-t border-[#EDE6F5] pt-6">
                <h3 className="font-editorial text-xl text-[#2D144B] mb-4">
                  Concept Deliverables Included
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#3D2E4F]">
                  {brand.deliverables.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-baseline gap-3 py-2 border-b border-[#F2ECF8]"
                    >
                      <span className="font-mono text-xs text-[#68587A] tabular-nums">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'identity' && (
            <div className="space-y-10 aura-fade-in">
              <div>
                <h3 className="font-editorial text-2xl text-[#2D144B] mb-2">
                  Colour Architecture
                </h3>
                <p className="text-sm text-[#68587A] mb-6">
                  Click any swatch to copy its HEX code directly to your clipboard.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {brand.palette.map((swatch) => {
                    const isCopied = copiedHex === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="group text-left border border-[#EDE6F5] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[#2D144B]"
                      >
                        <div
                          className="h-28 p-3 flex items-end justify-end transition-transform duration-200 group-hover:scale-[1.02]"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                              swatch.textDark ? 'text-[#2D144B]' : 'text-white'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3 h-3" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3 opacity-75" /> Copy
                              </>
                            )}
                          </span>
                        </div>
                        <div className="p-3 bg-white">
                          <p className="text-xs font-semibold text-[#2D144B]">{swatch.name}</p>
                          <p className="font-mono text-[11px] text-[#68587A] mt-0.5 tabular-nums">
                            {swatch.hex}
                          </p>
                          <p className="text-[11px] text-[#68587A] mt-1">{swatch.role}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#EDE6F5] pt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8" style={{ backgroundColor: brand.themeSurface }}>
                  <p className="text-xs text-[#68587A] mb-3">Display Typeface</p>
                  <p
                    className="font-editorial text-5xl leading-none mb-4"
                    style={{ color: brand.themeInk }}
                  >
                    Aa Bb Cc
                  </p>
                  <p className="text-sm font-semibold text-[#2D144B]">
                    {brand.typography.displayFont}
                  </p>
                  <p className="text-xs text-[#68587A] mt-1">{brand.typography.displayStyle}</p>
                </div>

                <div className="p-8 border border-[#EDE6F5] bg-white">
                  <p className="text-xs text-[#68587A] mb-3">Body &amp; System Typeface</p>
                  <p
                    className="font-sans text-4xl font-medium tracking-tight leading-none mb-5"
                    style={{ color: brand.themeInk }}
                  >
                    Aa Bb Cc
                  </p>
                  <p className="text-sm font-semibold text-[#2D144B]">
                    {brand.typography.bodyFont}
                  </p>
                  <p className="text-xs text-[#68587A] mt-1">{brand.typography.bodyStyle}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'packaging' && (
            <div className="space-y-8 aura-fade-in">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-7 bg-[#F5F0FA] overflow-hidden">
                  <img
                    src={brand.heroImage}
                    alt={brand.heroAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full min-h-[280px] object-cover"
                  />
                </div>
                <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
                  <div>
                    <p className="text-xs text-[#68587A] mb-1">Material Direction</p>
                    <h3 className="font-editorial text-3xl text-[#2D144B]">
                      Packaging &amp; Tactile Print
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {brand.packagingSpecs.map((spec) => (
                      <div key={spec.label} className="pb-4 border-b border-[#EDE6F5]">
                        <p className="text-xs font-semibold text-[#2D144B] mb-1">{spec.label}</p>
                        <p className="text-sm text-[#68587A] leading-relaxed">{spec.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Brand-specific bespoke collateral mockups */}
              {brand.id === 'noor-modest' && (
                <div className="border-t border-[#EDE6F5] pt-8">
                  <h3 className="font-editorial text-2xl text-[#2D144B] mb-5">
                    Embossed Clothing Hangtag &amp; Garment Label Mockup
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#EFE9E1] p-10 flex items-center justify-center">
                      <div className="w-52 bg-[#FCF9F4] shadow-lg px-6 py-10 flex flex-col items-center text-center border border-[#E6DDD0]">
                        <div className="w-3 h-3 rounded-full border border-[#B9A68E] mb-6" />
                        <BrandLogoLockup brandId="noor-modest" color="#431C3E" size="sm" />
                        <div className="w-10 h-px bg-[#D9CFC2] my-5" />
                        <p className="text-[10px] tracking-[0.22em] uppercase text-[#6D5F5A]">
                          Silk Blend Collection
                        </p>
                        <p className="font-mono text-[10px] text-[#8E817A] mt-2 tabular-nums">
                          SIZE M · IVORY
                        </p>
                      </div>
                    </div>
                    <div className="bg-[#431C3E] p-10 flex flex-col items-center justify-center text-center text-[#F6F2EC]">
                      <div className="border border-[#F6F2EC]/25 px-8 py-6 max-w-xs w-full">
                        <p className="text-[10px] tracking-[0.3em] uppercase text-[#CFC5D8] mb-3">
                          Woven Care Label
                        </p>
                        <p className="font-editorial text-2xl tracking-[0.18em] uppercase">
                          Noor Modest
                        </p>
                        <p className="text-[11px] text-[#CFC5D8] mt-3 leading-relaxed">
                          Dry clean or gentle cold wash. Designed for quiet longevity.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {brand.id === 'bloom-cafe' && (
                <div className="border-t border-[#EDE6F5] pt-8">
                  <h3 className="font-editorial text-2xl text-[#2D144B] mb-5">
                    Printed Café Menu Concept
                  </h3>
                  <div className="bg-[#EAE1D5] p-6 sm:p-10 flex justify-center">
                    <div className="w-full max-w-xl bg-[#FAF6F0] border border-[#DDD1C0] shadow-md p-8 sm:p-10 text-[#281C24]">
                      <div className="flex flex-col items-center text-center pb-6 border-b border-[#DED3C4]">
                        <BrandLogoLockup brandId="bloom-cafe" color="#4E244F" size="sm" />
                        <p className="text-[10px] tracking-[0.3em] uppercase text-[#6E5C68] mt-3">
                          Seasonal Beverage Menu
                        </p>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 text-sm">
                        <div className="space-y-3">
                          <p className="font-editorial italic text-lg text-[#4E244F]">
                            Signature Espresso
                          </p>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>House Espresso</span>
                            <span className="font-mono text-xs tabular-nums">$3.80</span>
                          </div>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>Velvet Cortado</span>
                            <span className="font-mono text-xs tabular-nums">$4.50</span>
                          </div>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>Lavender Honey Latte</span>
                            <span className="font-mono text-xs tabular-nums">$5.90</span>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <p className="font-editorial italic text-lg text-[#4E244F]">
                            Botanical &amp; Cold
                          </p>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>Iced Oat Matcha</span>
                            <span className="font-mono text-xs tabular-nums">$5.80</span>
                          </div>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>Rose Cardamom Cold Brew</span>
                            <span className="font-mono text-xs tabular-nums">$5.50</span>
                          </div>
                          <div className="flex justify-between border-b border-dotted border-[#D8CBBB] pb-1.5">
                            <span>Chamomile Pear Tea</span>
                            <span className="font-mono text-xs tabular-nums">$4.60</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {brand.id === 'luna-beauty' && (
                <div className="border-t border-[#EDE6F5] pt-8">
                  <h3 className="font-editorial text-2xl text-[#2D144B] mb-5">
                    Outer Carton &amp; Embossed Label Concept
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#E9E0F5] p-10 flex items-center justify-center">
                      <div className="w-56 bg-[#FAF8FC] shadow-lg px-7 py-10 flex flex-col items-center text-center border border-[#DFD3EF]">
                        <BrandLogoLockup brandId="luna-beauty" color="#2B193D" size="sm" />
                        <div className="w-8 h-px bg-[#C7B6DE] my-5" />
                        <p className="text-[11px] font-medium text-[#2B193D]">
                          Overnight Barrier Serum
                        </p>
                        <p className="text-[10px] text-[#68587A] mt-1">
                          Oat Lipid · Niacinamide · Chamomile
                        </p>
                        <p className="font-mono text-[10px] text-[#68587A] mt-6 tabular-nums">
                          30 ML / 1.0 FL. OZ.
                        </p>
                      </div>
                    </div>
                    <div className="bg-[#2B193D] p-10 flex items-center justify-center">
                      <div className="w-56 bg-[#E9E0F5] px-7 py-10 flex flex-col items-center text-center text-[#2B193D]">
                        <p className="text-[10px] tracking-[0.28em] uppercase mb-4">
                          Daily Ritual
                        </p>
                        <p className="font-editorial italic text-2xl leading-snug">
                          “Quiet care for sensitive skin.”
                        </p>
                        <p className="text-[10px] text-[#5B4573] mt-6">
                          Outer Box Inner Flap Copy
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'marketing' && (
            <div className="space-y-8 aura-fade-in">
              <div>
                <h3 className="font-editorial text-2xl text-[#2D144B] mb-2">
                  {brand.id === 'bloom-cafe'
                    ? 'Promotional Posters & Campaign Concepts'
                    : 'Social Media & Instagram Direction'}
                </h3>
                <p className="text-sm text-[#68587A]">
                  Consistent typography, spacing, and tonal balance designed for immediate brand
                  recognition across print and digital feeds.
                </p>
              </div>

              {brand.id === 'luna-beauty' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="aspect-square overflow-hidden border border-[#EDE6F5] relative bg-[#FAF8FC]">
                    <img
                      src={brand.secondaryImage || brand.heroImage}
                      alt={brand.secondaryAlt || brand.heroAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="aspect-square bg-[#E9E0F5] p-7 flex flex-col justify-between text-[#2B193D] border border-[#DCCFED]">
                    <p className="text-[10px] tracking-[0.25em] uppercase">Evening Formula</p>
                    <div>
                      <p className="font-editorial text-3xl leading-tight">
                        Restorative calm in three drops.
                      </p>
                      <p className="text-xs text-[#4D3866] mt-3">
                        Barrier lipids &amp; botanical chamomile.
                      </p>
                    </div>
                    <p className="text-[10px] font-medium tracking-[0.18em] uppercase">
                      Luna Beauty
                    </p>
                  </div>
                  <div className="aspect-square overflow-hidden border border-[#EDE6F5] relative bg-[#2B193D]">
                    <img
                      src={brand.heroImage}
                      alt={brand.heroAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1C0D2E]/85 via-[#1C0D2E]/40 to-transparent p-5 text-white">
                      <p className="font-editorial text-xl">First Small Batch</p>
                      <p className="text-[11px] text-[#E9E0F5] mt-0.5">Concept Launch Post</p>
                    </div>
                  </div>
                </div>
              )}

              {brand.id === 'noor-modest' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="aspect-[3/4] overflow-hidden border border-[#EDE6F5] bg-[#F4F0F5]">
                    <img
                      src={brand.secondaryImage || brand.heroImage}
                      alt={brand.secondaryAlt || brand.heroAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="aspect-[3/4] bg-[#431C3E] p-7 flex flex-col justify-between text-[#F6F2EC]">
                    <p className="text-[10px] tracking-[0.28em] uppercase text-[#CFC5D8]">
                      Lookbook 01
                    </p>
                    <div className="my-auto text-center">
                      <BrandLogoLockup brandId="noor-modest" color="#F6F2EC" size="md" />
                    </div>
                    <p className="font-editorial italic text-center text-base text-[#E9E0F5]">
                      Fluid silhouettes crafted for quiet grace.
                    </p>
                  </div>
                  <div className="aspect-[3/4] overflow-hidden border border-[#EDE6F5] relative bg-[#F6F2EC]">
                    <img
                      src={brand.heroImage}
                      alt={brand.heroAlt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#31192E]/85 via-[#31192E]/35 to-transparent p-5 text-white">
                      <p className="font-editorial text-xl">Signature Unboxing</p>
                      <p className="text-[11px] text-[#E9E0F5] mt-0.5">Social Carousel Cover</p>
                    </div>
                  </div>
                </div>
              )}

              {brand.id === 'bloom-cafe' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#4E244F] text-[#F3ECE2] p-10 flex flex-col justify-between min-h-[340px]">
                    <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-[#E1D2F0]">
                      <span>Seasonal Poster · A3</span>
                      <span>Bloom Café</span>
                    </div>
                    <div className="my-8">
                      <p className="font-editorial italic text-4xl sm:text-5xl leading-[1.08]">
                        Lavender
                        <br />
                        Honey Oat
                        <br />
                        Latte.
                      </p>
                      <p className="text-sm text-[#E1D2F0] mt-4 max-w-xs">
                        Single-origin espresso layered with delicate floral honey and silky oat
                        milk. Served hot or over ice.
                      </p>
                    </div>
                    <p className="text-xs font-mono tracking-wider text-[#F3ECE2]/80 tabular-nums">
                      $5.90 · AVAILABLE ALL SPRING
                    </p>
                  </div>

                  <div className="bg-[#E1D2F0] text-[#281C24] p-10 flex flex-col justify-between min-h-[340px] border border-[#D2BFE6]">
                    <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-[#4E244F]">
                      <span>Window Print · A2</span>
                      <span>Fresh Daily</span>
                    </div>
                    <div className="my-8 text-center">
                      <BrandLogoLockup brandId="bloom-cafe" color="#4E244F" size="md" />
                      <p className="font-editorial text-2xl mt-5">
                        Slow Mornings &amp; Warm Cardamom Buns.
                      </p>
                    </div>
                    <p className="text-xs text-center text-[#4E244F]">
                      Open Daily · Editable Location &amp; Hours Placeholder
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-[#EDE6F5]">
                {brand.marketingHighlights.map((item) => (
                  <div key={item.title} className="space-y-1.5">
                    <p className="text-[11px] text-[#68587A]">{item.metricLabel}</p>
                    <p className="text-sm font-semibold text-[#2D144B]">{item.title}</p>
                    <p className="text-xs text-[#68587A] leading-relaxed">{item.caption}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 md:px-10 py-5 border-t border-[#EDE6F5] bg-[#FCFAFE]">
          <p className="text-xs text-[#68587A]">
            Fictional concept showcase created by Aura Digital.
          </p>
          <button
            type="button"
            onClick={() =>
              onStartSimilar(
                brand.id === 'bloom-cafe'
                  ? 'Marketing & Packaging Design'
                  : 'Brand Identity Kit',
                `Inspired by ${brand.name}`
              )
            }
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2D144B] text-white text-sm font-medium hover:bg-[#4B2378] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Start a Similar Project
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
