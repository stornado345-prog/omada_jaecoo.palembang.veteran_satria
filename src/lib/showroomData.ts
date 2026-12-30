import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
} from 'firebase/firestore/lite';
import {
  SEED_GALLERY,
  SEED_PROMOS,
  SEED_SETTINGS,
  SEED_VEHICLES,
} from '../data/seedCatalog';
import type {
  GalleryItem,
  Promo,
  ShowroomBundle,
  SiteSettings,
  Vehicle,
} from '../types/showroom';
import { db } from './firebaseFirestoreLite';

export async function loadShowroomData(): Promise<ShowroomBundle> {
  try {
    const [vehiclesSnap, promosSnap, gallerySnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'vehicles'), orderBy('sortOrder', 'asc'), limit(50))),
      getDocs(query(collection(db, 'promos'), orderBy('sortOrder', 'asc'), limit(30))),
      getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(50))),
      getDoc(doc(db, 'siteSettings', 'main')),
    ]);

    const hasFirestoreCatalog = !vehiclesSnap.empty;

    return {
      vehicles: hasFirestoreCatalog
        ? vehiclesSnap.docs.map((snapshot) => snapshot.data() as Vehicle)
        : SEED_VEHICLES,
      promos: !promosSnap.empty
        ? promosSnap.docs.map((snapshot) => snapshot.data() as Promo)
        : SEED_PROMOS,
      gallery: !gallerySnap.empty
        ? gallerySnap.docs.map((snapshot) => snapshot.data() as GalleryItem)
        : SEED_GALLERY,
      settings: settingsSnap.exists()
        ? (settingsSnap.data() as SiteSettings)
        : SEED_SETTINGS,
      source: hasFirestoreCatalog ? 'firestore' : 'seed',
    };
  } catch (error) {
    console.warn('Menggunakan katalog awal sementara:', error);
    return {
      vehicles: SEED_VEHICLES,
      promos: SEED_PROMOS,
      gallery: SEED_GALLERY,
      settings: SEED_SETTINGS,
      source: 'seed',
    };
  }
}
