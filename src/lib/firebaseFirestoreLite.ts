import { getFirestore } from 'firebase/firestore/lite';
import firebaseConfig from '../../firebase-applet-config.json';
import { app } from './firebaseApp';

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
