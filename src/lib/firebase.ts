import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import firebaseConfig from '../../firebase-applet-config.json';
import { OperationType } from '../types';

const app = initializeApp(firebaseConfig);
export const firebaseApiKey = firebaseConfig.apiKey || '';
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function sanitizeId(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export function generateReferenceCode(prefix: 'DNG-BK' | 'DNG-CL'): string {
  const now = new Date();
  const datePart = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(
    2,
    '0'
  )}${String(now.getDate()).padStart(2, '0')}`;
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${datePart}-${randomPart}`;
}

async function compressImageToDataUrl(file: File, maxDimension = 1000, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webpUrl = canvas.toDataURL('image/webp', quality);
        if (webpUrl.length <= 320000) {
          resolve(webpUrl);
          return;
        }
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Validates and uploads an image file.
 * Attempts Firebase Storage first; if Storage is unconfigured/blocked, stores a compressed asset in /media/{mediaId}.
 */
export async function uploadMediaAsset(
  file: File,
  scope: 'gallery' | 'booking' | 'claim'
): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are supported.');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('Image size must be 6MB or smaller.');
  }
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in before uploading photographs.');
  }

  const assetId = `${scope}_${uid.slice(0, 8)}_${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 6)}`;

  try {
    const storageRef = ref(storage, `dangiz/${scope}/${assetId}`);
    const uploadPromise = uploadBytes(storageRef, file, { contentType: file.type });
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Storage upload timed out')), 5000)
    );
    await Promise.race([uploadPromise, timeoutPromise]);
    return await getDownloadURL(storageRef);
  } catch {
    const dataUrl = await compressImageToDataUrl(file);
    if (dataUrl.length > 345000) {
      throw new Error('Compressed image exceeds safe upload limit. Please choose a smaller photo.');
    }
    const mediaPath = `media/${assetId}`;
    try {
      await setDoc(doc(db, 'media', assetId), {
        ownerId: uid,
        scope,
        mimeType: 'image/webp',
        dataUrl,
        createdAt: serverTimestamp(),
      });
      return `firestore-media://${assetId}`;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, mediaPath);
    }
  }
}

export async function resolveMediaUrl(url: string): Promise<string> {
  if (!url.startsWith('firestore-media://')) {
    return url;
  }
  const mediaId = url.replace('firestore-media://', '');
  try {
    const snap = await getDoc(doc(db, 'media', mediaId));
    if (snap.exists()) {
      const data = snap.data() as { dataUrl?: string };
      return data.dataUrl || '';
    }
  } catch {
    return '';
  }
  return '';
}
