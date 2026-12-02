'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { completeGatewaySsoCallback } from '@/lib/api';

export default function AuthCallbackPage() {
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState('Đang hoàn tất đăng nhập Central Gateway...');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');

    if (!code || !state) {
      setErrorMessage('Thiếu mã xác thực từ Central Gateway.');
      return;
    }

    let cancelled = false;
    void completeGatewaySsoCallback(code, state)
      .then(() => {
        if (cancelled) return;
        setStatusMessage('Đăng nhập thành công! Đang đồng bộ không gian Firstlight...');
        router.replace('/');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setErrorMessage(
          error instanceof Error ? error.message : 'Không thể xác thực SSO với Central Gateway.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  return (
    <main className="min-h-[100dvh] flex items-center justify-center p-6">
      <div className="fl-glass rounded-3xl p-8 max-w-md w-full text-center flex flex-col items-center gap-4">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center border"
          style={{
            background: 'var(--fl-accent-soft)',
            borderColor: 'var(--fl-accent-ring)',
            color: 'var(--fl-accent)',
          }}
        >
          ✦
        </div>
        <h1 className="text-lg font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
          Firstlight SSO
        </h1>
        {errorMessage ? (
          <>
            <p className="text-sm text-rose-400">{errorMessage}</p>
            <button
              type="button"
              onClick={() => router.replace('/')}
              className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ background: 'var(--fl-accent)', color: 'var(--fl-on-accent)' }}
            >
              Quay về Firstlight
            </button>
          </>
        ) : (
          <p className="text-sm" style={{ color: 'var(--fl-text-sec)' }}>
            {statusMessage}
          </p>
        )}
      </div>
    </main>
  );
}
