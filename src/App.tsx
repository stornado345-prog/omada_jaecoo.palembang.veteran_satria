/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/motion/CustomCursor';
import {
  BackToTopButton,
  PREMIUM_EASE,
  ScrollProgressBar,
} from './components/motion/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { SeoManager } from './components/SeoManager';
import {
  SEED_GALLERY,
  SEED_PROMOS,
  SEED_SETTINGS,
  SEED_VEHICLES,
} from './data/seedCatalog';
import { getPathForRoute, getPathForVehicle, resolveRoute } from './lib/seoPages';
import type {
  GalleryItem,
  Promo,
  RouteView,
  SiteSettings,
  Vehicle,
} from './types/showroom';

const AboutContactView = lazy(() =>
  import('./components/AboutContactView').then(({ AboutContactView }) => ({
    default: AboutContactView,
  })),
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then(({ AdminDashboard }) => ({
    default: AdminDashboard,
  })),
);
const CatalogView = lazy(() =>
  import('./components/CatalogView').then(({ CatalogView }) => ({
    default: CatalogView,
  })),
);
const CompareView = lazy(() =>
  import('./components/CompareView').then(({ CompareView }) => ({
    default: CompareView,
  })),
);
const GalleryView = lazy(() =>
  import('./components/GalleryView').then(({ GalleryView }) => ({
    default: GalleryView,
  })),
);
const HomeView = lazy(() =>
  import('./components/HomeView').then(({ HomeView }) => ({
    default: HomeView,
  })),
);
const PromoView = lazy(() =>
  import('./components/PromoView').then(({ PromoView }) => ({
    default: PromoView,
  })),
);
const SimulationView = lazy(() =>
  import('./components/SimulationView').then(({ SimulationView }) => ({
    default: SimulationView,
  })),
);
const VehicleDetailView = lazy(() =>
  import('./components/VehicleDetailView').then(({ VehicleDetailView }) => ({
    default: VehicleDetailView,
  })),
);

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeMatch = resolveRoute(location.pathname, location.search);
  const route = routeMatch.route;
  const [vehicles, setVehicles] = useState<Vehicle[]>(SEED_VEHICLES);
  const [promos, setPromos] = useState<Promo[]>(SEED_PROMOS);
  const [gallery, setGallery] = useState<GalleryItem[]>(SEED_GALLERY);
  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [dataSource, setDataSource] = useState<'firestore' | 'seed'>('seed');

  const [simulationVehicleId, setSimulationVehicleId] = useState<string>(
    SEED_VEHICLES[0]?.id || '',
  );
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const selectedVehicleId = routeMatch.vehicleId || SEED_VEHICLES[0]?.id || '';

  useEffect(() => {
    if (routeMatch.notFound) {
      navigate('/', { replace: true });
    }
  }, [navigate, routeMatch.notFound]);

  const refreshShowroom = useCallback(async () => {
    const { loadShowroomData } = await import('./lib/showroomData');
    const bundle = await loadShowroomData();
    setVehicles(bundle.vehicles);
    setPromos(bundle.promos);
    setGallery(bundle.gallery);
    setSettings(bundle.settings);
    setDataSource(bundle.source);
  }, []);

  useEffect(() => {
    void refreshShowroom();
  }, [refreshShowroom]);

  const selectedVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0] || null;

  const navigateToRoute = useCallback((nextRoute: RouteView) => {
    navigate(
      getPathForRoute(
        nextRoute,
        nextRoute === 'detail' ? selectedVehicleId : undefined,
      ),
    );
  }, [navigate, selectedVehicleId]);

  const handleViewDetail = (vehicle: Vehicle) => {
    navigate(getPathForVehicle(vehicle));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (vehicleId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(vehicleId)) {
        return prev.filter((id) => id !== vehicleId);
      }
      if (prev.length >= 2) {
        return [prev[1], vehicleId];
      }
      return [...prev, vehicleId];
    });
  };

  const handleOpenSimulation = (vehicleId: string) => {
    setSimulationVehicleId(vehicleId);
    navigateToRoute('simulasi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewKey = route === 'detail' ? `detail-${selectedVehicle?.id ?? ''}` : route;

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col bg-white text-[#111827]">
          <ScrollProgressBar />
          <CustomCursor />

          <SeoManager settings={settings} vehicle={selectedVehicle} />

          <Navbar
            activeRoute={route}
            settings={settings}
            onNavigate={navigateToRoute}
          />

          <main className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={viewKey}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: PREMIUM_EASE }}
              >
                <Suspense fallback={null}>
                  {route === 'home' ? (
                    <HomeView
                      settings={settings}
                      vehicles={vehicles}
                      promos={promos}
                      compareIds={compareIds}
                      onNavigate={navigateToRoute}
                      onViewDetail={handleViewDetail}
                      onToggleCompare={handleToggleCompare}
                      onOpenSimulation={handleOpenSimulation}
                    />
                  ) : null}

                  {route === 'katalog' ? (
                    <CatalogView
                      vehicles={vehicles}
                      settings={settings}
                      compareIds={compareIds}
                      onViewDetail={handleViewDetail}
                      onToggleCompare={handleToggleCompare}
                      onClearCompare={() => setCompareIds([])}
                      onOpenCompare={() => {
                        navigateToRoute('compare');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  ) : null}

                  {route === 'detail' && selectedVehicle ? (
                    <VehicleDetailView
                      vehicle={selectedVehicle}
                      allVehicles={vehicles}
                      settings={settings}
                      isCompared={compareIds.includes(selectedVehicle.id)}
                      onBack={() => {
                        navigateToRoute('katalog');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onSelectVariant={handleViewDetail}
                      onToggleCompare={handleToggleCompare}
                      onOpenCompare={() => {
                        navigateToRoute('compare');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      onOpenSimulation={handleOpenSimulation}
                    />
                  ) : null}

                  {route === 'compare' ? (
                    <CompareView
                      vehicles={vehicles}
                      settings={settings}
                      initialIds={compareIds}
                      onViewDetail={handleViewDetail}
                    />
                  ) : null}

                  {route === 'promo' ? (
                    <PromoView
                      promos={promos}
                      settings={settings}
                      onNavigate={navigateToRoute}
                    />
                  ) : null}

                  {route === 'simulasi' ? (
                    <SimulationView
                      vehicles={vehicles}
                      settings={settings}
                      initialVehicleId={simulationVehicleId}
                    />
                  ) : null}

                  {route === 'galeri' ? (
                    <GalleryView items={gallery} settings={settings} />
                  ) : null}

                  {route === 'tentang' || route === 'kontak' ? (
                    <AboutContactView
                      mode={route}
                      settings={settings}
                      vehicles={vehicles}
                    />
                  ) : null}

                  {route === 'admin' ? (
                    <AdminDashboard
                      vehicles={vehicles}
                      promos={promos}
                      gallery={gallery}
                      settings={settings}
                      dataSource={dataSource}
                      onRefresh={refreshShowroom}
                    />
                  ) : null}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer settings={settings} onNavigate={navigateToRoute} />
          <BackToTopButton />
          <FloatingWhatsApp
            settings={settings}
            activeVehicle={route === 'detail' ? selectedVehicle : null}
          />
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
