'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { fetchCloudStartpage, loginWithGoogle, syncCloudStartpage } from '@/lib/api';
import { getDict } from '@/lib/i18n';
import { loadLocalSnapshot, saveCacheMeta, saveLocalSnapshot } from '@/lib/storage';
import type { LocaleCode } from '@/lib/types';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [locale, setLocale] = useState<LocaleCode>('vi');
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const local = loadLocalSnapshot();
    const resolvedLocale: LocaleCode = local.widgetVisibility.locale === 'en' ? 'en' : 'vi';
    setLocale(resolvedLocale);
    document.documentElement.setAttribute('data-mood', local.mood);
    document.documentElement.lang = resolvedLocale;

    const dict = getDict(resolvedLocale);
    let mounted = true;

    async function handleCallback() {
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
      const queryParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;

      const idToken = hashParams.get('id_token');
      const authError = hashParams.get('error') || queryParams?.get('error');

      if (authError) {
        if (typeof window !== 'undefined' && window.opener) {
          window.opener.postMessage(
            { type: 'GOOGLE_AUTH_ERROR', error: authError },
            window.location.origin,
          );
          window.close();
          return;
        }
        if (mounted) {
          setError(authError);
          setStatus('failed');
        }
        return;
      }

      if (!idToken) {
        if (mounted) {
          setError(dict.auth.callbackMissingToken);
          setStatus('failed');
        }
        return;
      }

      if (typeof window !== 'undefined' && window.opener) {
        window.opener.postMessage(
          { type: 'GOOGLE_AUTH_SUCCESS', credential: idToken },
          window.location.origin,
        );
        window.close();
        return;
      }

      try {
        const result = await loginWithGoogle(idToken);
        const cloud = await fetchCloudStartpage();
        const nowIso = new Date().toISOString();

        if (cloud && cloud.workspaces.length > 0) {
          saveLocalSnapshot(cloud);
          saveCacheMeta({ userId: result.user.id, lastSyncedAt: nowIso });
        } else {
          const currentLocal = loadLocalSnapshot();
          const saved = await syncCloudStartpage(currentLocal);
          if (saved) saveLocalSnapshot(saved);
          saveCacheMeta({ userId: result.user.id, lastSyncedAt: nowIso });
        }

        if (mounted) {
          setStatus('success');
          setTimeout(() => {
            router.replace('/');
          }, 450);
        }
      } catch (err: unknown) {
        if (mounted) {
          setError(err instanceof Error ? err.message : dict.auth.googleError);
          setStatus('failed');
        }
      }
    }

    void handleCallback();

    return () => {
      mounted = false;
    };
  }, [router]);

  const dict = getDict(locale);

  return (
    <main className="min-h-[100dvh] flex items-center justify-center p-6">
      <div className="fl-glass-elevated w-full max-w-[380px] rounded-[26px] p-7 text-center flex flex-col items-center gap-3.5">
        {status === 'verifying' ? (
          <>
            <Loader2 className="w-7 h-7 animate-spin" style={{ color: 'var(--fl-accent)' }} />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {dict.auth.callbackVerifying}
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--fl-text-sec)' }}>
              {dict.auth.callbackVerifyingDesc}
            </p>
          </>
        ) : null}

        {status === 'success' ? (
          <>
            <CheckCircle2 className="w-7 h-7" style={{ color: 'var(--fl-success)' }} />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {dict.auth.callbackSuccess}
            </h1>
            <p className="text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              {dict.auth.callbackSuccessDesc}
            </p>
          </>
        ) : null}

        {status === 'failed' ? (
          <>
            <AlertCircle className="w-7 h-7 text-rose-400" />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {dict.auth.callbackFailed}
            </h1>
            <p role="alert" className="text-xs text-rose-400 leading-relaxed">
              {error ?? dict.auth.googleError}
            </p>
            <Link
              href="/login"
              className="mt-1 px-4 py-2 rounded-xl text-xs font-semibold"
              style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
            >
              {dict.auth.backToLogin}
            </Link>
          </>
        ) : null}
      </div>
    </main>
  );
}
