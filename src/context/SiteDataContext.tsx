import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import {
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from '../data/defaultCatalog';
import { db, handleFirestoreError } from '../lib/firebase';
import {
  type CustomerReview,
  type GalleryItem,
  OperationType,
  type ServiceItem,
  type SiteContentConfig,
} from '../types';

interface SiteDataContextValue {
  services: ServiceItem[];
  allServices: ServiceItem[];
  gallery: GalleryItem[];
  reviews: CustomerReview[];
  siteContent: SiteContentConfig;
  loading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue | null>(null);

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  const [allServices, setAllServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    setLoading(true);
    try {
      const [servicesRes, galleryRes, reviewsRes, contentRes] = await Promise.allSettled([
        getDocs(query(collection(db, 'services'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'gallery'), orderBy('createdAt', 'desc'), limit(60))),
        getDocs(
          query(
            collection(db, 'reviews'),
            where('approved', '==', true),
            orderBy('createdAt', 'desc'),
            limit(30)
          )
        ),
        getDoc(doc(db, 'siteContent', 'main')),
      ]);

      if (servicesRes.status === 'fulfilled') {
        if (!servicesRes.value.empty) {
          const loaded = servicesRes.value.docs.map((d) => ({
            ...(d.data() as Omit<ServiceItem, 'id'>),
            id: d.id,
          }));
          setAllServices(loaded);
        } else {
          setAllServices(DEFAULT_SERVICES);
        }
      }

      if (galleryRes.status === 'fulfilled') {
        if (!galleryRes.value.empty) {
          const loaded = galleryRes.value.docs.map((d) => ({
            ...(d.data() as Omit<GalleryItem, 'id'>),
            id: d.id,
          }));
          setGallery(loaded);
        } else {
          setGallery(DEFAULT_GALLERY_ITEMS);
        }
      }

      if (reviewsRes.status === 'fulfilled') {
        setReviews(
          reviewsRes.value.docs.map((d) => ({
            ...(d.data() as Omit<CustomerReview, 'id'>),
            id: d.id,
          }))
        );
      } else {
        // Fallback query without composite index if needed
        try {
          const fallbackSnap = await getDocs(
            query(collection(db, 'reviews'), where('approved', '==', true), limit(30))
          );
          setReviews(
            fallbackSnap.docs.map((d) => ({
              ...(d.data() as Omit<CustomerReview, 'id'>),
              id: d.id,
            }))
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'reviews');
        }
      }

      if (contentRes.status === 'fulfilled' && contentRes.value.exists()) {
        setSiteContent({
          ...DEFAULT_SITE_CONTENT,
          ...(contentRes.value.data() as Partial<SiteContentConfig>),
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  const services = allServices.filter((s) => s.enabled);

  return (
    <SiteDataContext.Provider
      value={{
        services,
        allServices,
        gallery,
        reviews,
        siteContent,
        loading,
        refreshSiteData,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext);
  if (!ctx) throw new Error('useSiteData must be used inside SiteDataProvider');
  return ctx;
}
