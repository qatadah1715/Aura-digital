import { useCallback, useEffect, useState } from 'react';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  PRICING_PACKAGES,
  PricingPackage,
  ServiceItem,
  STUDIO_CONFIG,
  STUDIO_SERVICES,
} from '../config/studioConfig';
import { db } from '../lib/firebase';
import type { SiteSettingsDoc, StudioPackageDoc, StudioServiceDoc } from '../types/admin';

export const DEFAULT_SITE_SETTINGS: SiteSettingsDoc = {
  studioName: STUDIO_CONFIG.brandName,
  displayBrandName: STUDIO_CONFIG.displayBrandName,
  tagline: STUDIO_CONFIG.tagline,
  contactEmail: STUDIO_CONFIG.email,
  adminEmail: STUDIO_CONFIG.ownerEmail,
  whatsappNumber: STUDIO_CONFIG.defaultWhatsappNumber,
  whatsappMessage: STUDIO_CONFIG.defaultWhatsappMessage,
  locationNote: STUDIO_CONFIG.locationNote,
  responseExpectation: STUDIO_CONFIG.responseExpectation,
  heroTitleLine1: 'Make Your Brand',
  heroTitleAccent: 'Unforgettable',
  heroSubtitle:
    'Partner with an AI-assisted creative studio crafting distinctive logos, brand identity kits, social media systems, and packaging built to win your first loyal customers.',
  aboutHeading:
    'Thoughtful brand systems designed for clarity, restraint, and lasting presence.',
  aboutBody:
    'Aura Digital was founded with a straightforward conviction: emerging brands deserve the same typographic poise, material care, and visual consistency as established international houses—without months of agency overhead.',
};

export interface LiveStudioContent {
  settings: SiteSettingsDoc;
  services: ServiceItem[];
  packages: PricingPackage[];
  loading: boolean;
  refresh: () => Promise<void>;
}

/**
 * Quota-efficient one-time read of public studio configuration, services,
 * and pricing packages from Firestore, gracefully falling back to local defaults.
 */
export function useStudioContent(): LiveStudioContent {
  const [settings, setSettings] = useState<SiteSettingsDoc>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(STUDIO_SERVICES);
  const [packages, setPackages] = useState<PricingPackage[]>(PRICING_PACKAGES);
  const [loading, setLoading] = useState(true);

  const loadContent = useCallback(async () => {
    try {
      const [settingsSnap, servicesSnap, packagesSnap] = await Promise.all([
        getDoc(doc(db, 'siteSettings', 'studio')),
        getDocs(query(collection(db, 'studioServices'), orderBy('sortOrder', 'asc'), limit(20))),
        getDocs(query(collection(db, 'studioPackages'), orderBy('sortOrder', 'asc'), limit(20))),
      ]);

      if (settingsSnap.exists()) {
        const d = settingsSnap.data() as Partial<SiteSettingsDoc>;
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...d,
        });
      }

      if (!servicesSnap.empty) {
        const loadedServices: ServiceItem[] = servicesSnap.docs.map((docSnap) => {
          const d = docSnap.data() as StudioServiceDoc;
          return {
            index: d.index,
            title: d.title as ServiceItem['title'],
            summary: d.summary,
            deliverables: Array.isArray(d.deliverables) ? d.deliverables : [],
            timeline: d.timeline,
            span: d.span === 'wide' ? 'wide' : 'standard',
            accentSurface: d.accentSurface === 'mist' ? 'mist' : 'white',
          };
        });
        setServices(loadedServices);
      }

      if (!packagesSnap.empty) {
        const loadedPackages: PricingPackage[] = packagesSnap.docs.map((docSnap) => {
          const d = docSnap.data() as StudioPackageDoc;
          return {
            id: docSnap.id,
            name: d.name,
            subtitle: d.subtitle,
            price: d.price,
            priceNote: d.priceNote,
            timeline: d.timeline,
            revisions: d.revisions,
            featured: Boolean(d.featured),
            serviceMap: d.serviceMap as PricingPackage['serviceMap'],
            budgetMap: d.budgetMap as PricingPackage['budgetMap'],
            features: Array.isArray(d.features) ? d.features : [],
          };
        });
        setPackages(loadedPackages);
      }
    } catch {
      // Fall back gracefully to studioConfig.ts defaults if offline or uninitialized
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  return {
    settings,
    services,
    packages,
    loading,
    refresh: loadContent,
  };
}
