'use client';

import Link from 'next/link';
import { Cloud, ExternalLink, HardDrive, LogOut, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type { SessionUser } from '@/lib/types';
import { AuthForm } from './AuthForm';

interface AccountDrawerProps {
  open: boolean;
  user: SessionUser | null;
  syncStatus: 'local' | 'syncing' | 'synced';
  lastSyncedAt: string | null;
  onClose: () => void;
  onAuthSuccess: (user: SessionUser) => void;
  onManualSync: () => void;
  onSignOut: () => void;
}

export function AccountDrawer({
  open,
  user,
  syncStatus,
  lastSyncedAt,
  onClose,
  onAuthSuccess,
  onManualSync,
  onSignOut,
}: AccountDrawerProps) {
  if (!open) return null;

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
      })
    : 'Chưa đồng bộ';

  const initial = user?.username ? user.username.slice(0, 1).toUpperCase() : 'U';

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex justify-end p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Thông tin tài khoản Firstlight"
    >
      <aside className="fl-glass-elevated w-full max-w-[380px] h-full rounded-[26px] p-5 flex flex-col gap-5 overflow-y-auto custom-scrollbar">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold" style={{ color: 'var(--fl-text-pri)' }}>
              {user ? 'Tài khoản của bạn' : 'Đăng nhập Firstlight'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--fl-text-sec)' }}>
              {user
                ? 'Cache tức thì cục bộ · Lưu đồng bộ Cloud'
                : 'Dùng tài khoản Prism Hub để lưu cài đặt đa thiết bị'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer"
            style={{ borderColor: 'var(--fl-border)', color: 'var(--fl-text-sec)' }}
            aria-label="Đóng bảng tài khoản"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user ? (
          <>
            <div
              className="rounded-2xl p-4 border flex items-center gap-3.5"
              style={{ background: 'var(--fl-pill-hover)', borderColor: 'var(--fl-border-soft)' }}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.username}
                  className="w-12 h-12 rounded-2xl object-cover border"
                  style={{ borderColor: 'var(--fl-accent-ring)' }}
                />
              ) : (
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-base font-semibold border"
                  style={{
                    background: 'var(--fl-accent-soft)',
                    borderColor: 'var(--fl-accent-ring)',
                    color: 'var(--fl-accent)',
                  }}
                >
                  {initial}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className="text-sm font-semibold truncate"
                    style={{ color: 'var(--fl-text-pri)' }}
                  >
                    {user.username}
                  </span>
                  <span
                    className="mono text-xs px-2 py-0.5 rounded-full border"
                    style={{
                      background: 'var(--fl-accent-soft)',
                      borderColor: 'var(--fl-accent-ring)',
                      color: 'var(--fl-accent)',
                    }}
                  >
                    {user.role}
                  </span>
                </div>
                <p className="text-xs truncate mt-0.5" style={{ color: 'var(--fl-text-sec)' }}>
                  {user.email}
                </p>
              </div>
            </div>

            <section
              className="rounded-2xl p-4 border flex flex-col gap-3.5"
              style={{
                background: 'var(--fl-pill-hover)',
                borderColor: 'var(--fl-border-soft)',
              }}
            >
              <div
                className="flex items-center justify-between gap-2 pb-3 border-b"
                style={{ borderColor: 'var(--fl-border-soft)' }}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                  style={{ color: 'var(--fl-text-muted)' }}
                >
                  Đồng bộ Cloud
                </span>
                <span
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0"
                  style={{
                    background:
                      syncStatus === 'syncing' ? 'rgba(56,189,248,0.12)' : 'rgba(52,211,153,0.12)',
                    color: syncStatus === 'syncing' ? 'var(--fl-sky)' : 'var(--fl-success)',
                  }}
                >
                  <Cloud className="w-3.5 h-3.5 shrink-0" />
                  <span>{syncStatus === 'syncing' ? 'Đang đồng bộ...' : 'Đã đồng bộ'}</span>
                </span>
              </div>

              <div
                className="flex flex-col gap-2.5 text-xs"
                style={{ color: 'var(--fl-text-sec)' }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 min-w-0">
                    <HardDrive
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--fl-accent)' }}
                    />
                    <span className="truncate">Chế độ mở trang</span>
                  </span>
                  <span
                    className="font-medium whitespace-nowrap shrink-0"
                    style={{ color: 'var(--fl-text-pri)' }}
                  >
                    Cache-First (&lt; 50ms)
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 min-w-0">
                    <ShieldCheck
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: 'var(--fl-success)' }}
                    />
                    <span className="truncate">Đồng bộ gần nhất</span>
                  </span>
                  <span
                    className="mono whitespace-nowrap shrink-0"
                    style={{ color: 'var(--fl-text-pri)' }}
                  >
                    {formattedSyncTime}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onManualSync}
                disabled={syncStatus === 'syncing'}
                className="mt-0.5 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-opacity hover:opacity-95 disabled:opacity-60"
                style={{
                  background: 'var(--fl-accent-soft)',
                  borderColor: 'var(--fl-accent-ring)',
                  color: 'var(--fl-accent)',
                }}
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 shrink-0 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`}
                />
                <span>Đồng bộ ngay</span>
              </button>
            </section>

            <button
              type="button"
              onClick={onSignOut}
              className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-medium text-rose-400 cursor-pointer hover:bg-rose-500/10 transition-colors"
              style={{ borderColor: 'rgba(244,63,94,0.28)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất & về mặc định</span>
            </button>
          </>
        ) : (
          <>
            <div
              className="rounded-2xl p-3.5 border text-xs leading-relaxed flex items-start gap-2.5"
              style={{
                background: 'var(--fl-pill-hover)',
                borderColor: 'var(--fl-border-soft)',
                color: 'var(--fl-text-sec)',
              }}
            >
              <HardDrive
                className="w-4 h-4 shrink-0 mt-0.5"
                style={{ color: 'var(--fl-accent)' }}
              />
              <span>
                Cài đặt hiện tại đang được lưu nhanh trong{' '}
                <strong style={{ color: 'var(--fl-text-pri)' }}>Local Cache</strong>. Đăng nhập để
                sao lưu & đồng bộ cấu hình sang máy khác.
              </span>
            </div>

            <AuthForm
              onSuccess={(loggedInUser) => {
                onAuthSuccess(loggedInUser);
                onClose();
              }}
            />

            <div
              className="mt-auto pt-3 border-t flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--fl-border-soft)' }}
            >
              <span style={{ color: 'var(--fl-text-muted)' }}>Trang đăng nhập đầy đủ</span>
              <Link
                href="/login"
                onClick={onClose}
                className="flex items-center gap-1 font-medium hover:underline"
                style={{ color: 'var(--fl-accent)' }}
              >
                <span>Mở /login</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
