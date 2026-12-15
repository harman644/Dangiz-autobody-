import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  browserPopupRedirectResolver,
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  db,
  firebaseApiKey,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import { OperationType, type PreferredContact, type UserProfile } from '../types';

export const AUTHORIZED_ADMIN_EMAILS = [
  'dangizautobody@pm.me',
  'jaswindersohal54@gmail.com',
  'shonkijatt270808@gmail.com',
] as const;

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (AUTHORIZED_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export function getAuthEnvironmentInfo() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return { isIOS: false, isMobile: false, isInIframe: false };
  }
  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isMobile = isIOS || /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }
  return { isIOS, isMobile, isInIframe };
}

function isHostnameAuthorized(hostname: string, authorizedDomains: string[]): boolean {
  const host = hostname.trim().toLowerCase();
  if (!host) return false;
  if (host === 'localhost' || host === '127.0.0.1') return true;
  return authorizedDomains.some((entry) => {
    const domain = entry.trim().toLowerCase();
    if (!domain) return false;
    return host === domain || host.endsWith(`.${domain}`);
  });
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  adminChecking: boolean;
  adminVerifiedOnServer: boolean;
  adminVerifyError: string;
  isDomainAuthorized: boolean | null;
  currentHostname: string;
  authRedirectError: string;
  retryAdminVerification: () => Promise<void>;
  signInWithGoogle: () => Promise<User | null>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadCurrentUser: () => Promise<User | null>;
  logout: () => Promise<void>;
  updateCustomerProfile: (updates: {
    displayName: string;
    phone: string;
    preferredContact: PreferredContact;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);
  const [adminVerifiedOnServer, setAdminVerifiedOnServer] = useState(false);
  const [adminVerifyError, setAdminVerifyError] = useState('');
  const [isDomainAuthorized, setIsDomainAuthorized] = useState<boolean | null>(null);
  const [authRedirectError, setAuthRedirectError] = useState('');
  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    if (!firebaseUser.emailVerified) {
      return;
    }
    const userPath = `users/${firebaseUser.uid}`;
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      } else {
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Client',
          email: firebaseUser.email || '',
          phone: '',
          preferredContact: 'Phone',
          role: 'customer',
        };
        await setDoc(userRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile(newProfile);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, userPath);
    }
  }, []);

  const verifyAdminWithServer = useCallback(async (firebaseUser: User | null) => {
    if (
      !firebaseUser ||
      !firebaseUser.emailVerified ||
      !isAuthorizedAdminEmail(firebaseUser.email)
    ) {
      setAdminVerifiedOnServer(false);
      setAdminVerifyError('');
      setAdminChecking(false);
      return;
    }
    setAdminChecking(true);
    setAdminVerifyError('');
    try {
      const token = await firebaseUser.getIdToken();
      const response = await fetch('/api/auth/verify-admin', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.ok) {
        const data = (await response.json()) as { authorized?: boolean };
        setAdminVerifiedOnServer(Boolean(data.authorized));
      } else {
        setAdminVerifiedOnServer(false);
        if (response.status >= 500 || response.status === 404) {
          setAdminVerifyError('CRM verification service is temporarily unavailable.');
        }
      }
    } catch {
      setAdminVerifiedOnServer(false);
      setAdminVerifyError('Unable to reach CRM verification service.');
    } finally {
      setAdminChecking(false);
    }
  }, []);

  const retryAdminVerification = useCallback(async () => {
    if (auth.currentUser) {
      await verifyAdminWithServer(auth.currentUser);
    }
  }, [verifyAdminWithServer]);

  useEffect(() => {
    // Check in background whether the active hostname (e.g., Vercel preview URL) is in Firebase authorizedDomains
    if (firebaseApiKey && currentHostname) {
      void fetch(
        `https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=${encodeURIComponent(
          firebaseApiKey
        )}`
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { authorizedDomains?: string[] } | null) => {
          if (data && Array.isArray(data.authorizedDomains)) {
            setIsDomainAuthorized(isHostnameAuthorized(currentHostname, data.authorizedDomains));
          }
        })
        .catch(() => {
          // Non-blocking pre-flight check
        });
    }

    // Handle any returning signInWithRedirect outcome cleanly
    void getRedirectResult(auth, browserPopupRedirectResolver)
      .then(async (result) => {
        if (result?.user) {
          setAuthRedirectError('');
          await Promise.allSettled([
            syncUserProfile(result.user),
            verifyAdminWithServer(result.user),
          ]);
        }
      })
      .catch((err) => {
        const message = err instanceof Error ? err.message : String(err);
        if (message && !message.includes('null')) {
          setAuthRedirectError(message);
        }
      });

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await Promise.allSettled([
          syncUserProfile(firebaseUser),
          verifyAdminWithServer(firebaseUser),
        ]);
      } else {
        setProfile(null);
        setAdminVerifiedOnServer(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [currentHostname, syncUserProfile, verifyAdminWithServer]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthRedirectError('');
    if (isDomainAuthorized === false) {
      const domainError = new Error('This deployment domain is not authorized for Google Sign-In.') as Error & {
        code: string;
      };
      domainError.code = 'auth/unauthorized-domain';
      throw domainError;
    }

    const { isIOS, isInIframe } = getAuthEnvironmentInfo();

    try {
      // signInWithPopup works across Desktop, Android, and iOS Safari/Chrome top-level tabs
      // via window.opener postMessage without relying on third-party iframe storage blocked by Apple ITP.
      const result = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
      setUser(result.user);
      await Promise.allSettled([
        syncUserProfile(result.user),
        verifyAdminWithServer(result.user),
      ]);
      return result.user;
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const shouldTryRedirect =
        !isInIframe &&
        !isIOS &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/web-storage-unsupported');

      if (shouldTryRedirect) {
        await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
        return null;
      }
      throw err;
    }
  }, [isDomainAuthorized, syncUserProfile, verifyAdminWithServer]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const result = await signInWithEmailAndPassword(auth, email.trim(), password);
      await verifyAdminWithServer(result.user);
      return result.user;
    },
    [verifyAdminWithServer]
  );

  const registerWithEmail = useCallback(async (name: string, email: string, password: string) => {
    const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(result.user, { displayName: name.trim() });
    }
    await sendEmailVerification(result.user);
    return result.user;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const reloadCurrentUser = useCallback(async () => {
    if (!auth.currentUser) return null;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser(refreshed);
    if (refreshed) {
      await Promise.allSettled([
        syncUserProfile(refreshed),
        verifyAdminWithServer(refreshed),
      ]);
    }
    return refreshed;
  }, [syncUserProfile, verifyAdminWithServer]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
    setAdminVerifiedOnServer(false);
  }, []);

  const updateCustomerProfile = useCallback(
    async (updates: {
      displayName: string;
      phone: string;
      preferredContact: PreferredContact;
    }) => {
      if (!user) throw new Error('Not authenticated');
      const userPath = `users/${user.uid}`;
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(
          userRef,
          {
            uid: user.uid,
            email: user.email || '',
            role: 'customer',
            displayName: updates.displayName.trim(),
            phone: updates.phone.trim(),
            preferredContact: updates.preferredContact,
            createdAt: (await getDoc(userRef)).data()?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        setProfile({
          uid: user.uid,
          email: user.email || '',
          role: 'customer',
          displayName: updates.displayName.trim(),
          phone: updates.phone.trim(),
          preferredContact: updates.preferredContact,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user]
  );

  const isAdmin =
    Boolean(user?.emailVerified) &&
    isAuthorizedAdminEmail(user?.email) &&
    adminVerifiedOnServer;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        adminChecking,
        adminVerifiedOnServer,
        adminVerifyError,
        isDomainAuthorized,
        currentHostname,
        authRedirectError,
        retryAdminVerification,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        resetPassword,
        resendVerificationEmail,
        reloadCurrentUser,
        logout,
        updateCustomerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
