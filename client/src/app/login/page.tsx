'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AuthForm } from '@/components/AuthForm';
import { HorizonLightField } from '@/components/HorizonLightField';
import { fetchCloudStartpage, syncCloudStartpage } from '@/lib/api';
import { loadLocalSnapshot, saveCacheMeta, saveLocalSnapshot } from '@/lib/storage';
import type { MoodId, SessionUser } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const [mood, setMood] = useState<MoodId>('dawn');

  useEffect(() => {
    const local = loadLocalSnapshot();
    setMood(local.mood);
    document.documentElement.setAttribute('data-mood', local.mood);
  }, []);

  const handleSuccess = async (user: SessionUser) => {
    const cloud = await fetchCloudStartpage();
    const nowIso = new Date().toISOString();
    if (cloud && cloud.workspaces.length > 0) {
      saveLocalSnapshot(cloud);
      saveCacheMeta({ userId: user.id, lastSyncedAt: nowIso });
    } else {
      const local = loadLocalSnapshot();
      const saved = await syncCloudStartpage(local);
      if (saved) saveLocalSnapshot(saved);
      saveCacheMeta({ userId: user.id, lastSyncedAt: nowIso });
    }
    router.replace('/');
  };

  return (
    <div className="relative min-h-[100dvh] flex items-center justify-center p-5">
      <HorizonLightField
        mood={mood}
        fxPreset="rays"
        motionPaused={false}
        motionAmplitude={100}
        showGrain={true}
      />

      <main className="relative z-10 w-full max-w-[420px] fl-glass-elevated rounded-[28px] p-6 sm:p-7 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              style={{ color: 'var(--fl-accent)' }}
            >
              <path
                d="M12 3V5.5M5.6 6.6L7.4 8.4M18.4 6.6L16.6 8.4M7 15.5C7 12.74 9.24 10.5 12 10.5C14.76 10.5 17 12.74 17 15.5M3 16.5H21M6.5 20H17.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              Firstlight
            </span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border hover:opacity-90"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-sec)' }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </Link>
        </div>

        <div>
          <h1
            className="text-xl font-semibold tracking-tight"
            style={{ color: 'var(--fl-text-pri)' }}
          >
            Đồng bộ không gian cá nhân
          </h1>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--fl-text-sec)' }}>
            Đăng nhập bằng tài khoản Prism Hub để lưu theme, hiệu ứng, lối tắt và ghi chú lên Cloud.
          </p>
        </div>

        <AuthForm onSuccess={(u) => void handleSuccess(u)} />
      </main>
    </div>
  );
}
