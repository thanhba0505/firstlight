'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { fetchCloudStartpage, loginWithGoogle, syncCloudStartpage } from '@/lib/api';
import { loadLocalSnapshot, saveCacheMeta, saveLocalSnapshot } from '@/lib/storage';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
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
          setError('Không tìm thấy mã xác thực từ Google.');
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
          const local = loadLocalSnapshot();
          const saved = await syncCloudStartpage(local);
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
          setError(
            err instanceof Error
              ? err.message
              : 'Đăng nhập bằng Google thất bại. Vui lòng thử lại.',
          );
          setStatus('failed');
        }
      }
    }

    void handleCallback();

    return () => {
      mounted = false;
    };
  }, [router]);

  return (
    <main className="min-h-[100dvh] flex items-center justify-center p-6">
      <div className="fl-glass-elevated w-full max-w-[380px] rounded-[26px] p-7 text-center flex flex-col items-center gap-3.5">
        {status === 'verifying' ? (
          <>
            <Loader2 className="w-7 h-7 animate-spin" style={{ color: 'var(--fl-accent)' }} />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Đang xác thực Google...
            </h1>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--fl-text-sec)' }}>
              Vui lòng đợi trong giây lát để hoàn tất phiên đăng nhập Firstlight.
            </p>
          </>
        ) : null}

        {status === 'success' ? (
          <>
            <CheckCircle2 className="w-7 h-7" style={{ color: 'var(--fl-success)' }} />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Đăng nhập thành công
            </h1>
            <p className="text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              Đang chuyển về không gian Firstlight của bạn...
            </p>
          </>
        ) : null}

        {status === 'failed' ? (
          <>
            <AlertCircle className="w-7 h-7 text-rose-400" />
            <h1 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Xác thực thất bại
            </h1>
            <p role="alert" className="text-xs text-rose-400 leading-relaxed">
              {error ?? 'Không thể hoàn tất đăng nhập bằng Google.'}
            </p>
            <Link
              href="/login"
              className="mt-1 px-4 py-2 rounded-xl text-xs font-semibold"
              style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
            >
              Quay lại đăng nhập
            </Link>
          </>
        ) : null}
      </div>
    </main>
  );
}
