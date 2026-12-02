'use client';

import { useEffect, useState } from 'react';
import { MOOD_META } from '@/lib/defaults';
import type { MoodId } from '@/lib/types';

interface SolarClockHeroProps {
  mood: MoodId;
  showSolarArc: boolean;
  zenMode: boolean;
  zenIntention: string;
  username: string | null;
  onChangeZenIntention: (value: string) => void;
}

const WEEKDAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export function SolarClockHero({
  mood,
  showSolarArc,
  zenMode,
  zenIntention,
  username,
  onChangeZenIntention,
}: SolarClockHeroProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const hours = now ? String(now.getHours()).padStart(2, '0') : '06';
  const minutes = now ? String(now.getMinutes()).padStart(2, '0') : '15';
  const mins = now ? now.getHours() * 60 + now.getMinutes() : 375;
  const solarProgress = Math.max(0, Math.min(1, (mins - 354) / 704));

  const sunX =
    (1 - solarProgress) * (1 - solarProgress) * 14 +
    2 * (1 - solarProgress) * solarProgress * 130 +
    solarProgress * solarProgress * 246;
  const sunY =
    (1 - solarProgress) * (1 - solarProgress) * 38 +
    2 * (1 - solarProgress) * solarProgress * -10 +
    solarProgress * solarProgress * 38;

  const dateStr = now
    ? `${WEEKDAYS_VI[now.getDay()]}, ${now.getDate()} tháng ${now.getMonth() + 1}`
    : 'Hôm nay';
  const greetingSuffix = username ? `, ${username}` : '';

  return (
    <div className="flex flex-col items-center text-center gap-1">
      {showSolarArc ? (
        <div className="flex flex-col items-center mb-0.5">
          <svg
            viewBox="0 0 260 44"
            className="w-[210px] sm:w-[240px] h-auto overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 14 38 Q 130 -10 246 38"
              stroke="currentColor"
              strokeOpacity="0.14"
              strokeWidth="1.4"
            />
            <path
              d="M 14 38 Q 130 -10 246 38"
              stroke="var(--fl-accent)"
              strokeWidth="2"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray="100"
              strokeDashoffset={String(100 * (1 - solarProgress))}
            />
            <circle
              cx={sunX.toFixed(1)}
              cy={sunY.toFixed(1)}
              r="12"
              fill="var(--fl-accent)"
              fillOpacity="0.22"
            />
            <circle cx={sunX.toFixed(1)} cy={sunY.toFixed(1)} r="4.5" fill="var(--fl-accent)" />
          </svg>
        </div>
      ) : null}

      <div className="clock-hero mono select-none" aria-live="polite">
        {hours}:{minutes}
      </div>

      <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--fl-text-sec)' }}>
        {dateStr} · {MOOD_META[mood].greeting}
        {greetingSuffix}
      </p>

      {zenMode ? (
        <div className="mt-4 w-full max-w-md">
          <input
            type="text"
            value={zenIntention}
            onChange={(e) => onChangeZenIntention(e.target.value)}
            placeholder="Đặt mục tiêu chính cho phiên tập trung này..."
            className="w-full text-center bg-transparent border-b px-3 py-2 text-sm outline-none"
            style={{
              borderColor: 'var(--fl-border)',
              color: 'var(--fl-text-pri)',
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
