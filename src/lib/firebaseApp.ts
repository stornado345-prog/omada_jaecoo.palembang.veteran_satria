import { getApp, getApps, initializeApp } from 'firebase/app';
import firebaseConfig from '../../firebase-applet-config.json';

export const app = getApps().some(({ name }) => name === '[DEFAULT]')
  ? getApp()
  : initializeApp(firebaseConfig);
