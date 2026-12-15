import React, { useMemo, useState } from 'react';
import { ExternalLink, Lock, Mail } from 'lucide-react';
import {
  getAuthEnvironmentInfo,
  isAuthorizedAdminEmail,
  useAuth,
} from '../context/AuthContext';

interface AuthGatePanelProps {
  title?: string;
  subtitle?: string;
  crmMode?: boolean;
  onSuccess?: () => void;
}

export function AuthGatePanel({
  title = 'Client Account Sign In',
  subtitle = 'Sign in with Google or your email account to manage appointments, track insurance claims, and access service history.',
  crmMode = false,
  onSuccess,
}: AuthGatePanelProps) {
  const {
    authRedirectError,
    isDomainAuthorized,
    currentHostname,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
  } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const { isIOS, isMobile, isInIframe } = useMemo(() => getAuthEnvironmentInfo(), []);
  const directTabUrl = typeof window !== 'undefined' ? window.location.href : '/';
  const isVercelPreviewHost =
    currentHostname.endsWith('.vercel.app') &&
    currentHostname !== 'dangizautobody.vercel.app' &&
    currentHostname !== 'dangiz-autobody-9syh.vercel.app';
  const productionUrl =
    typeof window !== 'undefined'
      ? `https://dangizautobody.vercel.app${window.location.pathname}${window.location.search}`
      : 'https://dangizautobody.vercel.app/crm';

  const handleGoogle = async () => {
    setError('');
    setNotice('');
    if (isIOS && isInIframe) {
      setError(
        'iOS browsers block Google Sign-In popups inside embedded preview frames. Tap "Open in Browser Tab for Google Sign-In" below to sign in directly in Safari or Chrome.'
      );
      return;
    }
    setBusy(true);
    try {
      const signedInUser = await signInWithGoogle();
      if (signedInUser) {
        onSuccess?.();
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      const rawMessage = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (code === 'auth/unauthorized-domain') {
        const currentHost = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setError(
          `Domain authorization required: Add "${currentHost}" under Firebase Console -> Authentication -> Settings -> Authorized domains (Project: stunning-union-68spf) to enable Google Sign-In on this deployment.`
        );
      } else if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        setError(
          isInIframe
            ? 'Your browser blocked the Google Sign-In popup inside this embedded preview. Please tap "Open in Browser Tab for Google Sign-In" below or sign in using Email & Password.'
            : isIOS
            ? 'Please tap "Allow" if your browser asks to open a pop-up window for Google Sign-In, or sign in with your Authorized Admin Email & Password below.'
            : 'The Google Sign-In window could not complete. Please allow popups or sign in using Email & Password below.'
        );
      } else {
        setError(rawMessage);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (crmMode && !isAuthorizedAdminEmail(email)) {
      setError(
        'Access denied. Only authorized DANGIZ AUTOBODY PVT LTD administrator emails can log in to the CRM portal.'
      );
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const u = await signInWithEmail(email, password);
        if (!u.emailVerified) {
          setNotice(
            'Your email is not verified yet. Please check your inbox for the verification link, or sign in with Google.'
          );
        } else {
          onSuccess?.();
        }
      } else if (mode === 'register') {
        await registerWithEmail(name, email, password);
        setNotice(
          'Account created. A verification email has been sent—please verify your email before accessing the portal.'
        );
        setMode('login');
      } else {
        await resetPassword(email);
        setNotice('Password reset instructions have been sent to your email address.');
        setMode('login');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Email/password authentication is not enabled yet in Firebase Console (Authentication -> Sign-in method -> Email/Password). Please use Continue with Google.'
        );
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const displayError = error || authRedirectError;

  return (
    <div className="bg-[#06152B] border border-[#123B72] p-7 sm:p-10 max-w-lg w-full mx-auto space-y-6">
      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-[#D71920] font-semibold">
          {crmMode ? 'RESTRICTED ADMIN ACCESS' : 'SECURE ACCESS'}
        </p>
        <h2 className="font-garamond text-3xl text-white">{title}</h2>
        <p className="text-sm text-[#C8D0DA] leading-relaxed">{subtitle}</p>
      </div>

      {displayError && (
        <div className="border border-[#D71920] bg-[#D71920]/10 px-4 py-3 text-xs text-white leading-relaxed">
          {displayError}
        </div>
      )}
      {notice && (
        <div className="border border-[#123B72] bg-[#123B72]/30 px-4 py-3 text-xs text-white leading-relaxed">
          {notice}
        </div>
      )}

      {isDomainAuthorized === false && (
        <div className="border border-[#D71920] bg-[#071D3B] p-4 space-y-3">
          <p className="text-xs text-white leading-relaxed">
            Google Sign-In is disabled on <span className="font-mono-data text-[#D71920]">{currentHostname}</span> because this domain is not listed under Firebase Authorized Domains yet. Add <span className="font-mono-data">{currentHostname}</span> in Firebase Console (Project <span className="font-mono-data">stunning-union-68spf</span> → Authentication → Settings → Authorized domains), or sign in using Email &amp; Password below.
          </p>
          {isVercelPreviewHost && (
            <a
              href={productionUrl}
              className="w-full bg-[#D71920] hover:bg-[#b5141a] text-white font-semibold text-xs uppercase tracking-[0.14em] py-2.5 px-4 flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Authorized Production Domain</span>
            </a>
          )}
        </div>
      )}

      {isInIframe && (isIOS || isMobile) && (
        <div className="border border-[#123B72] bg-[#071D3B] p-4 space-y-3">
          <p className="text-xs text-[#C8D0DA] leading-relaxed">
            Mobile browsers restrict Google Sign-In popups inside embedded previews. Open this page in a full browser tab for seamless Google Sign-In:
          </p>
          <a
            href={directTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-white hover:bg-[#C8D0DA] text-[#071D3B] font-semibold text-xs uppercase tracking-[0.16em] py-3 px-4 flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Open in Browser Tab for Google Sign-In</span>
          </a>
        </div>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={handleGoogle}
        className="w-full bg-white hover:bg-[#C8D0DA] text-[#071D3B] font-semibold text-xs uppercase tracking-[0.16em] py-3.5 px-5 flex items-center justify-center gap-3 transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {isInIframe && !isIOS && !isMobile && (
        <div className="text-center">
          <a
            href={directTabUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-[#C8D0DA]/80 hover:text-white underline"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Trouble with popup? Open in full browser tab</span>
          </a>
        </div>
      )}

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#123B72]" />
        <span className="shrink-0 mx-4 text-xs uppercase tracking-[0.18em] text-[#C8D0DA]/70">
          {crmMode ? 'Or Authorized Admin Email' : 'Or Email Authentication'}
        </span>
        <div className="flex-grow border-t border-[#123B72]" />
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white px-4 py-3 text-sm text-white outline-none"
            />
          </div>
        )}

        <div>
          <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-1.5">
            {crmMode ? 'Authorized Admin Email' : 'Email Address'}
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#C8D0DA]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={crmMode ? 'Authorized administrator email' : undefined}
              className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white pl-10 pr-4 py-3 text-sm text-white outline-none"
            />
          </div>
        </div>

        {mode !== 'reset' && (
          <div>
            <label className="block text-xs uppercase tracking-[0.14em] text-[#C8D0DA] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C8D0DA]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#071D3B] border border-[#123B72] focus:border-white pl-10 pr-4 py-3 text-sm text-white outline-none"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full bg-[#D71920] hover:bg-[#b5141a] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.18em] py-3.5 transition-colors"
        >
          {busy
            ? 'Please wait...'
            : mode === 'login'
            ? crmMode
              ? 'Sign In to CRM Portal'
              : 'Sign In with Email'
            : mode === 'register'
            ? crmMode
              ? 'Activate Admin Account'
              : 'Create Account'
            : 'Send Password Reset Email'}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#C8D0DA] pt-2">
        {mode === 'login' ? (
          <>
            <button
              type="button"
              onClick={() => setMode('register')}
              className="hover:text-white underline"
            >
              {crmMode ? 'First-time admin email setup' : 'Create new customer account'}
            </button>
            <button
              type="button"
              onClick={() => setMode('reset')}
              className="hover:text-white underline"
            >
              Forgot password?
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setMode('login')}
            className="hover:text-white underline"
          >
            Back to sign in
          </button>
        )}
      </div>
    </div>
  );
}
