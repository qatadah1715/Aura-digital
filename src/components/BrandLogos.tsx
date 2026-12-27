import type { ConceptBrandId } from '../data/portfolioData';

interface LogoProps {
  brandId: ConceptBrandId;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export function BrandLogoLockup({
  brandId,
  color = 'currentColor',
  size = 'md',
  showTagline = false,
}: LogoProps) {
  const markSize = size === 'lg' ? 52 : size === 'sm' ? 28 : 38;
  const wordClass =
    size === 'lg'
      ? 'text-3xl md:text-4xl tracking-[0.2em]'
      : size === 'sm'
      ? 'text-base tracking-[0.18em]'
      : 'text-xl md:text-2xl tracking-[0.2em]';

  if (brandId === 'luna-beauty') {
    return (
      <div className="inline-flex flex-col items-center gap-2 select-none" style={{ color }}>
        <svg
          width={markSize}
          height={markSize}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M36 10C23.85 10 14 19.85 14 32C14 44.15 23.85 54 36 54C42.2 54 47.8 51.42 51.8 47.28C49.65 48.1 47.32 48.55 44.88 48.55C34.04 48.55 25.25 39.76 25.25 28.92C25.25 20.66 30.36 13.59 37.6 10.7C37.07 10.24 36.54 10 36 10Z"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="43" cy="21" r="2.2" fill="currentColor" />
          <path d="M43 13V16M43 26V29M35 21H38M48 21H51" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <div className="flex flex-col items-center text-center">
          <span className={`font-editorial font-medium uppercase leading-none ${wordClass}`}>
            Luna
          </span>
          <span className="mt-1 text-[10px] tracking-[0.38em] uppercase opacity-75">
            Beauty
          </span>
          {showTagline && (
            <span className="mt-2 font-editorial italic text-sm opacity-75 tracking-normal">
              Calm Botanical Rituals
            </span>
          )}
        </div>
      </div>
    );
  }

  if (brandId === 'noor-modest') {
    return (
      <div className="inline-flex flex-col items-center gap-2.5 select-none" style={{ color }}>
        <svg
          width={markSize}
          height={markSize}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 54V28C16 17.5 23.16 9 32 9C40.84 9 48 17.5 48 28V54"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M23 54V31C23 24.2 27.03 18.7 32 18.7C36.97 18.7 41 24.2 41 31V54"
            stroke="currentColor"
            strokeWidth="1.15"
            opacity="0.7"
          />
          <line x1="12" y1="54" x2="52" y2="54" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="32" cy="31" r="2.2" fill="currentColor" />
        </svg>
        <div className="flex flex-col items-center text-center">
          <span className={`font-editorial font-medium uppercase leading-none ${wordClass}`}>
            Noor
          </span>
          <span className="mt-1 text-[10px] tracking-[0.42em] uppercase opacity-75">
            Modest
          </span>
          {showTagline && (
            <span className="mt-2 font-editorial italic text-sm opacity-75 tracking-normal">
              Grace in Every Fold
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-center gap-2 select-none" style={{ color }}>
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <path d="M32 54V16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path
          d="M32 42C24 41 18 35 17 28C24 28 30 33 32 42Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M32 34C40 33 46 27 47 20C40 20 34 25 32 34Z"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <path
          d="M32 16C28.5 11.5 30 7 32 6C34 7 35.5 11.5 32 16Z"
          fill="currentColor"
        />
        <circle cx="24" cy="18" r="1.6" fill="currentColor" opacity="0.6" />
        <circle cx="40" cy="14" r="1.4" fill="currentColor" opacity="0.6" />
      </svg>
      <div className="flex flex-col items-center text-center">
        <span className={`font-editorial font-medium uppercase leading-none ${wordClass}`}>
          Bloom
        </span>
        <span className="mt-1 text-[10px] tracking-[0.42em] uppercase opacity-75">
          Café
        </span>
        {showTagline && (
          <span className="mt-2 font-editorial italic text-sm opacity-75 tracking-normal">
            Slow Mornings, Crafted Daily
          </span>
        )}
      </div>
    </div>
  );
}
