import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import {
  BudgetOption,
  FAQ_ITEMS,
  ServiceOption,
  STUDIO_CONFIG,
  TESTIMONIAL_PLACEHOLDERS,
} from './config/studioConfig';
import {
  CONCEPT_BRANDS,
  ConceptBrandCaseStudy,
  PortfolioFilter,
} from './data/portfolioData';
import { useStudioContent } from './hooks/useStudioContent';
import { testFirestoreConnection } from './lib/firebase';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BrandLogoLockup } from './components/BrandLogos';
import { CaseStudyModal } from './components/CaseStudyModal';
import { ContactSection } from './components/ContactSection';
import { FloatingWhatsapp } from './components/FloatingWhatsapp';

const HERO_CORNER_CARDS = [
  {
    src: '/src/assets/images/luna_packaging_hero_1798381673305.jpg',
    alt: 'LUNA BEAUTY frosted glass serum bottle and matte lavender jar concept',
    label: 'Luna Beauty',
    positionClass: 'top-10 left-4 xl:left-10 w-44 xl:w-52 -rotate-6 aura-float-a',
    frameClass: 'bg-gradient-to-br from-[#F7D7EC] via-[#E9DDF8] to-[#FFFFFF]',
  },
  {
    src: '/src/assets/images/noor_editorial_fashion_1798381674475.jpg',
    alt: 'NOOR MODEST flowing silk abaya editorial lookbook concept',
    label: 'Noor Modest',
    positionClass: 'top-12 right-4 xl:right-10 w-44 xl:w-52 rotate-6 aura-float-b',
    frameClass: 'bg-gradient-to-br from-[#F5C6E8] via-[#F2D3C8] to-[#E9E0F5]',
  },
  {
    src: '/src/assets/images/noor_bag_tag_hero_1798381675106.jpg',
    alt: 'NOOR MODEST ivory rigid boutique shopping bag and cotton hangtag concept',
    label: 'Packaging',
    positionClass: 'bottom-10 left-8 xl:left-20 w-44 xl:w-56 rotate-3 aura-float-b',
    frameClass: 'bg-gradient-to-tr from-[#E3D4F8] via-[#F6DEF0] to-[#FFFFFF]',
  },
  {
    src: '/src/assets/images/bloom_coffee_cup_hero_1798381675767.jpg',
    alt: 'BLOOM CAFÉ takeaway coffee cup with deep plum embossed sleeve',
    label: 'Bloom Café',
    positionClass: 'bottom-8 right-8 xl:right-20 w-44 xl:w-56 -rotate-3 aura-float-a',
    frameClass: 'bg-gradient-to-tl from-[#E1C8F2] via-[#F4DCE6] to-[#FFFFFF]',
  },
];

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

const PORTFOLIO_FILTERS: PortfolioFilter[] = [
  'All',
  'Beauty & Skincare',
  'Fashion',
  'Food & Beverage',
];

const STUDIO_PILLARS = [
  {
    index: '01',
    title: 'Human-Led Art Direction',
    body: 'Strategy, hierarchy, typography, and brand positioning are directed by human taste and commercial clarity—never left to generic templates.',
  },
  {
    index: '02',
    title: 'AI-Assisted Exploration',
    body: 'We harness modern AI tools during early concept sketching, lighting studies, and mockup staging to explore bolder directions faster.',
  },
  {
    index: '03',
    title: 'Production-Ready Craft',
    body: 'Every delivered logo, packaging dieline, menu layout, and social kit is manually refined as clean vector and high-resolution master artwork.',
  },
];

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();
  return hash === '#/admin' || hash === '#admin' || path === '/admin';
}

export default function App() {
  const { settings, services, packages, refresh } = useStudioContent();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>('All');
  const [selectedBrand, setSelectedBrand] = useState<ConceptBrandCaseStudy | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [showAdmin, setShowAdmin] = useState<boolean>(() => isAdminRoute());
  const [showLoaderBar, setShowLoaderBar] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const [preselectedService, setPreselectedService] = useState<ServiceOption | undefined>(undefined);
  const [preselectedBudget, setPreselectedBudget] = useState<BudgetOption | undefined>(undefined);
  const [sourcePackage, setSourcePackage] = useState<string | undefined>(undefined);

  useEffect(() => {
    void testFirestoreConnection();

    const syncRoute = () => setShowAdmin(isAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);

    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    if (showAdmin) return;

    const timer = window.setTimeout(() => setShowLoaderBar(false), 780);
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Subtle scroll-reveal observer for sections below the fold
    const sections = document.querySelectorAll('.reveal-section');
    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
      );
      sections.forEach((el) => observer?.observe(el));
    } else {
      sections.forEach((el) => el.classList.add('is-visible'));
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [showAdmin]);

  const openAdmin = () => {
    setMobileMenuOpen(false);
    setSelectedBrand(null);
    if (window.location.hash !== '#/admin') {
      window.history.pushState(null, '', '#/admin');
    }
    setShowAdmin(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const closeAdmin = () => {
    if (window.location.pathname.toLowerCase() === '/admin') {
      window.history.replaceState(null, '', '/');
    } else if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    setShowAdmin(false);
    void refresh();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateToContact = (options?: {
    service?: ServiceOption;
    budget?: BudgetOption;
    source?: string;
  }) => {
    if (options?.service) setPreselectedService(options.service);
    if (options?.budget) setPreselectedBudget(options.budget);
    if (options?.source) setSourcePackage(options.source);
    setSelectedBrand(null);
    setMobileMenuOpen(false);
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const visibleBrands =
    portfolioFilter === 'All'
      ? CONCEPT_BRANDS
      : CONCEPT_BRANDS.filter((b) => b.industry === portfolioFilter);

  if (showAdmin) {
    return (
      <AdminDashboard
        settings={settings}
        onRefreshSiteContent={refresh}
        onExit={closeAdmin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#1C0D2E] flex flex-col">
      {/* Subtle top entrance progress shimmer (zero content blocking) */}
      {showLoaderBar && (
        <div
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-[#E9E0F5] pointer-events-none"
        >
          <div className="h-full w-full bg-[#2D144B] aura-loader-bar" />
        </div>
      )}

      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header
        className={`sticky top-0 z-30 h-16 md:h-18 px-6 md:px-10 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-sm border-[#E6DAF2]'
            : 'bg-[#E4D7F5]/95 backdrop-blur-sm border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#home"
            className="font-editorial text-xl md:text-2xl font-semibold tracking-[0.06em] text-[#2D144B] whitespace-nowrap shrink-0"
          >
            {settings.displayBrandName}
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#3D2E4F]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="nav-link-underline hover:text-[#2D144B] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigateToContact()}
              className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-full bg-[#4F39B8] text-white text-xs font-medium hover:bg-[#2D144B] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
            >
              Start a Project
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[#2D144B] hover:bg-white/60 rounded-full transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-40 bg-white border-t border-[#E6DAF2] md:hidden flex flex-col justify-between p-6 aura-fade-in">
          <nav className="flex flex-col divide-y divide-[#F2ECF8]" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-4 font-editorial text-2xl text-[#2D144B] flex items-center justify-between"
              >
                <span>{link.label}</span>
                <ArrowUpRight className="w-4 h-4 text-[#68587A]" />
              </a>
            ))}
          </nav>
          <div className="space-y-4 pt-6 border-t border-[#E6DAF2]">
            <button
              type="button"
              onClick={() => navigateToContact()}
              className="w-full py-3 bg-[#2D144B] text-white text-sm font-medium hover:bg-[#4B2378] transition-colors cursor-pointer"
            >
              Start a Project
            </button>
            <p className="text-xs text-center text-[#68587A]">{settings.contactEmail}</p>
          </div>
        </div>
      )}

      <main className="flex-1">
        {/* 01. HOME / HERO — Centered Full-Bleed Soft Lavender Showcase */}
        <section
          id="home"
          className="relative overflow-hidden bg-gradient-to-b from-[#E4D7F5] via-[#EBE0F8] to-[#F3ECFC]"
        >
          {/* Minimal 4-point decorative star line marks framing the headline */}
          <svg
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute top-32 left-[23%] w-8 h-8 text-[#2D144B]/80"
            viewBox="0 0 32 32"
            fill="none"
          >
            <path
              d="M16 3L18.2 13.8L29 16L18.2 18.2L16 29L13.8 18.2L3 16L13.8 13.8L16 3Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute top-44 right-[20%] w-7 h-7 text-[#2D144B]/85"
            viewBox="0 0 32 32"
            fill="none"
          >
            <path
              d="M16 3L18.2 13.8L29 16L18.2 18.2L16 29L13.8 18.2L3 16L13.8 13.8L16 3Z"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            aria-hidden="true"
            className="hidden lg:block pointer-events-none absolute bottom-24 left-[36%] w-5 h-5 text-[#2D144B]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 1L14.1 9.9L23 12L14.1 14.1L12 23L9.9 14.1L1 12L9.9 9.9L12 1Z" />
          </svg>

          <div className="relative max-w-7xl mx-auto px-6 md:px-10 pt-16 pb-14 md:pt-24 md:pb-24 lg:min-h-[640px] flex flex-col justify-center">
            {/* Desktop framed corner concept visuals */}
            {HERO_CORNER_CARDS.map((card) => (
              <div
                key={card.label}
                className={`hidden lg:block absolute ${card.positionClass} p-2 rounded-[2rem] shadow-lg border border-white/70 ${card.frameClass}`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[1.5rem] bg-[#F5F0FA]">
                  <img
                    src={card.src}
                    alt={card.alt}
                    referrerPolicy="no-referrer"
                    loading="eager"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            ))}

            {/* Centered Hero Focal Copy */}
            <div className="relative z-10 max-w-2xl mx-auto text-center aura-reveal">
              <p className="text-xs font-medium text-[#4A3566] mb-5 tracking-[0.02em]">
                01. Aura Digital <span aria-hidden="true">·</span> AI-Assisted Creative &amp; Branding Studio
              </p>

              <h1
                className="font-sans font-semibold tracking-[-0.03em] leading-[1.06] text-[#1C0D2E]"
                style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.5rem)' }}
              >
                {settings.heroTitleLine1}
                <br />
                <span className="text-[#5C44C4]">{settings.heroTitleAccent}</span>
              </h1>

              <p className="mt-6 text-base md:text-lg leading-relaxed text-[#3D2E4F] max-w-xl mx-auto">
                {settings.heroSubtitle}
              </p>

              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                <button
                  type="button"
                  onClick={() => navigateToContact()}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-[#4F39B8] text-white text-sm font-medium hover:bg-[#2D144B] transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-md"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#portfolio"
                  className="text-sm font-medium text-[#2D144B] underline underline-offset-8 decoration-[#2D144B]/30 hover:decoration-[#2D144B] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Concept Work
                </a>
              </div>
            </div>

            {/* Mobile & Tablet 2x2 showcase row so no visual overlaps text */}
            <div className="lg:hidden mt-12 grid grid-cols-2 gap-3 max-w-lg mx-auto w-full aura-reveal aura-reveal-delay-1">
              {HERO_CORNER_CARDS.map((card) => (
                <div
                  key={card.label}
                  className={`p-1.5 rounded-2xl shadow-sm border border-white/70 ${card.frameClass}`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F5F0FA]">
                    <img
                      src={card.src}
                      alt={card.alt}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quiet full-width discipline hairline strip below the hero */}
          <div className="border-t border-[#D9C8EE] bg-white/55 backdrop-blur-xs">
            <div className="max-w-7xl mx-auto px-6 md:px-10 py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs text-[#4A3566]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>Logo Design</span>
                <span aria-hidden="true">·</span>
                <span>Brand Identity Kits</span>
                <span aria-hidden="true">·</span>
                <span>Social Media Design</span>
                <span aria-hidden="true">·</span>
                <span>Marketing &amp; Packaging Design</span>
              </div>
              <span>Now accepting founding client projects</span>
            </div>
          </div>
        </section>

        {/* 2. ABOUT — Studio Philosophy */}
        <section
          id="about"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-white border-t border-[#F2ECF8]"
        >
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs text-[#68587A]">02. About Us</p>
              <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl text-[#2D144B] leading-[1.12]">
                {settings.aboutHeading}
              </h2>
              <p className="text-sm md:text-base leading-relaxed text-[#3D2E4F] max-w-xl">
                {settings.aboutBody}
              </p>
              <p className="text-sm leading-relaxed text-[#68587A] max-w-xl">
                Our workflow keeps human designers firmly in charge of strategy, proportion, and
                final execution while using AI-assisted tools responsibly to accelerate moodboarding,
                concept visualization, and presentation speed.
              </p>
            </div>

            <div className="lg:col-span-6 divide-y divide-[#EDE6F5] border-t border-b border-[#EDE6F5]">
              {STUDIO_PILLARS.map((pillar) => (
                <div key={pillar.index} className="py-7 grid grid-cols-12 gap-4 items-baseline">
                  <span className="col-span-2 font-mono text-xs text-[#68587A] tabular-nums">
                    {pillar.index}
                  </span>
                  <div className="col-span-10 space-y-2">
                    <h3 className="font-editorial text-2xl text-[#2D144B]">{pillar.title}</h3>
                    <p className="text-sm leading-relaxed text-[#68587A]">{pillar.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. SERVICES — Soft Lavender Architectural Band */}
        <section
          id="services"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-[#E9E0F5]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
              <div className="max-w-2xl">
                <p className="text-xs text-[#54406B] mb-3">03. Our Services</p>
                <h2 className="font-editorial text-4xl md:text-5xl text-[#2D144B] leading-[1.08]">
                  Design services tailored for cohesive brand launches.
                </h2>
              </div>
              <p className="text-sm text-[#3D2E4F] max-w-sm">
                Every service includes structured milestones, clear revision rounds, and clean
                master files ready for print and digital rollout.
              </p>
            </div>

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {services.map((service) => (
                <article
                  key={service.index}
                  className={`${
                    service.span === 'wide' ? 'lg:col-span-7' : 'lg:col-span-5'
                  } ${
                    service.accentSurface === 'mist' ? 'bg-[#F8F4FC]' : 'bg-white'
                  } p-8 md:p-10 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 mb-6">
                      <span className="font-mono text-xs text-[#68587A] tabular-nums">
                        {service.index}
                      </span>
                      <span className="text-xs text-[#68587A]">{service.timeline}</span>
                    </div>
                    <h3 className="font-editorial text-3xl text-[#2D144B] mb-3">
                      {service.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#3D2E4F] max-w-xl">
                      {service.summary}
                    </p>
                    <ul className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs text-[#3D2E4F] border-t border-[#EDE6F5] pt-6">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#2D144B] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigateToContact({
                          service: service.title,
                          source: `Service: ${service.title}`,
                        })
                      }
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D144B] hover:text-[#4B2378] underline underline-offset-4 decoration-[#C7B6DE] hover:decoration-[#2D144B] transition-colors cursor-pointer"
                    >
                      Inquire about {service.title}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. PORTFOLIO — 3 Fictional Concept Brands with Detailed Case-Study Viewers */}
        <section
          id="portfolio"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-white"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
              <div className="max-w-2xl">
                <p className="text-xs text-[#68587A] mb-3">
                  04. Our Portfolio <span aria-hidden="true">·</span> Fictional Concept Projects
                </p>
                <h2 className="font-editorial text-4xl md:text-5xl text-[#2D144B] leading-[1.08]">
                  Three complete brand worlds built to demonstrate our craft.
                </h2>
                <p className="text-sm text-[#68587A] mt-4 leading-relaxed">
                  Luna Beauty, Noor Modest, and Bloom Café are original fictional concept studies
                  created by Aura Digital. Select any brand to inspect its logo system, colour
                  palette, packaging concepts, menus, posters, and social layouts.
                </p>
              </div>

              {/* Interactive Filter Control */}
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F5F0FA] overflow-x-auto max-w-full shrink-0"
                role="tablist"
                aria-label="Filter concept brands by industry"
              >
                {PORTFOLIO_FILTERS.map((filter) => {
                  const active = portfolioFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPortfolioFilter(filter)}
                      className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-[#2D144B] shadow-xs'
                          : 'text-[#68587A] hover:text-[#2D144B]'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-16">
              {visibleBrands.map((brand, idx) => (
                <article
                  key={brand.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-16 border-b border-[#EDE6F5] last:border-b-0 last:pb-0"
                >
                  {/* Visual Showcase Column */}
                  <div
                    className={`lg:col-span-7 ${
                      idx % 2 === 1 ? 'lg:order-2' : ''
                    } group relative overflow-hidden bg-[#F5F0FA] cursor-pointer`}
                    onClick={() => setSelectedBrand(brand)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedBrand(brand);
                      }
                    }}
                    aria-label={`Open ${brand.name} case study`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden">
                      <img
                        src={brand.heroImage}
                        alt={brand.heroAlt}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>

                  {/* Editorial Summary & Mini Identity Column */}
                  <div
                    className={`lg:col-span-5 flex flex-col justify-between gap-8 py-2 ${
                      idx % 2 === 1 ? 'lg:order-1' : ''
                    }`}
                  >
                    <div className="space-y-5">
                      <p className="text-xs text-[#68587A]">
                        Concept Project <span aria-hidden="true">·</span> {brand.industry}
                      </p>

                      {/* Inline Vector Logo Preview */}
                      <div
                        className="px-6 py-7 flex items-center justify-center"
                        style={{ backgroundColor: brand.themeSurface }}
                      >
                        <BrandLogoLockup brandId={brand.id} color={brand.themeInk} size="md" />
                      </div>

                      <div>
                        <h3 className="font-editorial text-3xl text-[#2D144B]">
                          {brand.name}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#3D2E4F] mt-2">
                          {brand.summary}
                        </p>
                      </div>

                      {/* Mini Colour Palette Strip */}
                      <div>
                        <p className="text-[11px] text-[#68587A] mb-2">Concept Colour Palette</p>
                        <div className="flex h-7 w-full overflow-hidden border border-[#EDE6F5]">
                          {brand.palette.map((sw) => (
                            <div
                              key={sw.hex}
                              title={`${sw.name} (${sw.hex})`}
                              className="flex-1"
                              style={{ backgroundColor: sw.hex }}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between mt-1.5 font-mono text-[10px] text-[#68587A] tabular-nums">
                          <span>{brand.palette[0].hex}</span>
                          <span>{brand.palette[2].hex}</span>
                          <span>{brand.palette[3].hex}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#EDE6F5]">
                      <span className="text-xs text-[#68587A]">
                        {brand.deliverables.length} deliverables inside
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedBrand(brand)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D144B] text-white text-xs font-medium hover:bg-[#4B2378] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        View Case Study
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. PRICING — Clean Service Packages */}
        <section
          id="pricing"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-[#FCFAFE] border-t border-[#EDE6F5]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs text-[#68587A] mb-3">05. Pricing &amp; Packages</p>
              <h2 className="font-editorial text-4xl md:text-5xl text-[#2D144B] leading-[1.08]">
                Clear packages for every stage of your brand.
              </h2>
              <p className="text-sm text-[#68587A] mt-4">
                Rates below are editable starting placeholders in USD. Every inquiry receives a
                tailored written quote matched to your exact deliverables.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {packages.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`p-8 md:p-9 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                    pkg.featured
                      ? 'bg-[#2D144B] text-white border border-[#2D144B]'
                      : 'bg-white text-[#1C0D2E] border border-[#DCCFED]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-4">
                      <h3
                        className={`font-editorial text-3xl ${
                          pkg.featured ? 'text-white' : 'text-[#2D144B]'
                        }`}
                      >
                        {pkg.name}
                      </h3>
                      {pkg.featured && (
                        <span className="text-[11px] text-[#E9E0F5] whitespace-nowrap shrink-0">
                          Most Popular
                        </span>
                      )}
                    </div>

                    <p
                      className={`text-sm leading-relaxed mb-7 ${
                        pkg.featured ? 'text-[#E9E0F5]' : 'text-[#68587A]'
                      }`}
                    >
                      {pkg.subtitle}
                    </p>

                    <div
                      className={`pb-6 mb-6 border-b ${
                        pkg.featured ? 'border-white/15' : 'border-[#EDE6F5]'
                      }`}
                    >
                      <p className="font-editorial text-5xl leading-none tabular-nums">
                        {pkg.price}
                      </p>
                      <p
                        className={`text-[11px] mt-2 ${
                          pkg.featured ? 'text-[#E9E0F5]/80' : 'text-[#68587A]'
                        }`}
                      >
                        {pkg.timeline} <span aria-hidden="true">·</span> {pkg.revisions}
                      </p>
                    </div>

                    <ul className="space-y-3 text-xs leading-relaxed">
                      {pkg.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                              pkg.featured ? 'text-[#E9E0F5]' : 'text-[#2D144B]'
                            }`}
                          />
                          <span className={pkg.featured ? 'text-[#F5F0FA]' : 'text-[#3D2E4F]'}>
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-10 pt-4">
                    <button
                      type="button"
                      onClick={() =>
                        navigateToContact({
                          service: pkg.serviceMap,
                          budget: pkg.budgetMap,
                          source: `${pkg.name} Package (${pkg.price})`,
                        })
                      }
                      className={`w-full py-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        pkg.featured
                          ? 'bg-[#E9E0F5] text-[#2D144B] hover:bg-white'
                          : 'bg-[#2D144B] text-white hover:bg-[#4B2378]'
                      }`}
                    >
                      Select {pkg.name}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 06. CLIENT TESTIMONIALS — Honest Editable Placeholder Slots (Zero Invented Reviews) */}
        <section
          id="testimonials"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-[#F5F0FA] border-t border-[#E6DAF2]"
        >
          <div className="max-w-7xl mx-auto">
            <div className="max-w-2xl mb-14">
              <p className="text-xs text-[#68587A] mb-3">06. Client Testimonials</p>
              <h2 className="font-editorial text-4xl md:text-5xl text-[#2D144B] leading-[1.08]">
                Reserved for our first founding client stories.
              </h2>
              <p className="text-sm text-[#3D2E4F] mt-4 leading-relaxed">
                Aura Digital never publishes fabricated reviews or invented star ratings. These
                editable spaces are ready to feature verified feedback from our founding partners
                as projects launch.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {TESTIMONIAL_PLACEHOLDERS.map((slot) => (
                <article
                  key={slot.id}
                  className="bg-white border border-dashed border-[#C7B6DE] p-8 flex flex-col justify-between gap-8"
                >
                  <div className="space-y-4">
                    <p className="text-[11px] text-[#68587A]">{slot.label}</p>
                    <p className="font-editorial italic text-2xl text-[#3D2E4F] leading-snug">
                      “{slot.quotePlaceholder}”
                    </p>
                  </div>
                  <div className="border-t border-[#EDE6F5] pt-4 text-xs">
                    <p className="font-medium text-[#2D144B]">{slot.authorPlaceholder}</p>
                    <p className="text-[#68587A] mt-0.5">{slot.projectPlaceholder}</p>
                  </div>
                </article>
              ))}

              <article className="bg-[#2D144B] text-white p-8 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <p className="text-[11px] text-[#E9E0F5]">Founding Partner Spot</p>
                  <h3 className="font-editorial text-3xl leading-tight">
                    Be one of our first brands featured here.
                  </h3>
                  <p className="text-sm text-[#E9E0F5]/90 leading-relaxed">
                    Start your brand identity, packaging, or social media launch with dedicated
                    studio attention from concept through final files.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigateToContact({
                      source: 'Founding Client Inquiry',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-full bg-[#E9E0F5] text-[#2D144B] text-xs font-medium hover:bg-white transition-colors cursor-pointer"
                >
                  Book a Founding Project
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            </div>
          </div>
        </section>

        {/* 07. FAQ — Accessible Accordion */}
        <section
          id="faq"
          className="reveal-section py-24 md:py-32 px-6 md:px-10 bg-white border-t border-[#EDE6F5]"
        >
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs text-[#68587A]">07. Frequently Asked</p>
              <h2 className="font-editorial text-4xl text-[#2D144B] leading-[1.1]">
                Process, pricing &amp; revisions.
              </h2>
              <p className="text-sm text-[#68587A] leading-relaxed">
                Straightforward answers to the questions founders ask before starting a branding
                project with us.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#EDE6F5] border-t border-b border-[#EDE6F5]">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="w-full py-6 flex items-start justify-between gap-6 text-left cursor-pointer group"
                    >
                      <span className="font-editorial text-xl md:text-2xl text-[#2D144B] group-hover:text-[#4B2378] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#68587A] shrink-0 mt-1 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#2D144B]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-6 pr-8 text-sm leading-relaxed text-[#3D2E4F] aura-fade-in">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. CONTACT — Real Firestore-backed Inquiry Form */}
        <ContactSection
          settings={settings}
          preselectedService={preselectedService}
          preselectedBudget={preselectedBudget}
          sourcePackage={sourcePackage}
          onClearPreselect={() => {
            setPreselectedService(undefined);
            setPreselectedBudget(undefined);
            setSourcePackage(undefined);
          }}
        />
      </main>

      {/* 8. PROFESSIONAL FOOTER */}
      <footer className="bg-[#1F0E33] text-[#E9E0F5] px-6 md:px-10 pt-16 pb-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <p className="font-editorial text-3xl text-white tracking-[0.04em]">
                {settings.displayBrandName}
              </p>
              <p className="font-editorial italic text-lg text-[#E9E0F5]/90">
                {settings.tagline}
              </p>
              <p className="text-xs text-[#C7B6DE] leading-relaxed max-w-sm">
                AI-assisted creative design and branding studio crafting logos, visual identities,
                social media systems, and tactile packaging for modern founders worldwide.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-sans text-xs font-semibold text-white mb-4">Navigation</h3>
              <ul className="space-y-2.5 text-xs text-[#C7B6DE]">
                <li>
                  <a href="#home" className="hover:text-white transition-colors">
                    Home
                  </a>
                </li>
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="hover:text-white transition-colors">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="font-sans text-xs font-semibold text-white mb-4">Social</h3>
              <ul className="space-y-2.5 text-xs text-[#C7B6DE]">
                {STUDIO_CONFIG.socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      title={social.handle}
                      className="hover:text-white transition-colors"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="font-sans text-xs font-semibold text-white mb-4">Contact</h3>
              <p className="text-xs">
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="text-white hover:underline underline-offset-4"
                >
                  {settings.contactEmail}
                </a>
              </p>
              <p className="text-xs text-[#C7B6DE] leading-relaxed">
                {settings.locationNote}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={openAdmin}
                  className="text-xs text-[#E9E0F5] underline underline-offset-4 decoration-white/30 hover:decoration-white transition-colors cursor-pointer"
                >
                  Admin Dashboard
                </button>
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#C7B6DE]">
            <p>© {new Date().getFullYear()} {settings.studioName}. All rights reserved.</p>
            <p>Portfolio items shown are self-initiated fictional concept projects.</p>
          </div>
        </div>
      </footer>

      {/* Interactive Detailed Case-Study Modal */}
      <CaseStudyModal
        brand={selectedBrand}
        onClose={() => setSelectedBrand(null)}
        onStartSimilar={(service, source) => navigateToContact({ service, source })}
      />

      {/* Floating WhatsApp Contact Button */}
      <FloatingWhatsapp
        defaultNumber={settings.whatsappNumber}
        defaultMessage={settings.whatsappMessage}
      />
    </div>
  );
}
