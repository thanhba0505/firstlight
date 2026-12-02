'use client';

import { useEffect, useState } from 'react';
import type { FirstlightDict } from '@/lib/i18n';
import type { ClockFormat, MoodId } from '@/lib/types';

interface SolarClockHeroProps {
  mood: MoodId;
  showSolarArc: boolean;
  clockFormat: ClockFormat;
  showSeconds: boolean;
  sunriseMinutes: number;
  sunsetMinutes: number;
  username: string | null;
  dict: FirstlightDict;
}

export function SolarClockHero({
  mood,
  showSolarArc,
  clockFormat,
  showSeconds,
  sunriseMinutes,
  sunsetMinutes,
  username,
  dict,
}: SolarClockHeroProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const rawHours = now ? now.getHours() : 6;
  const rawMinutes = now ? now.getMinutes() : 15;
  const rawSeconds = now ? now.getSeconds() : 0;

  const is12h = clockFormat === '12h';
  const period = rawHours >= 12 ? 'PM' : 'AM';
  const displayHour = is12h ? rawHours % 12 || 12 : rawHours;

  const hours = String(displayHour).padStart(2, '0');
  const minutes = String(rawMinutes).padStart(2, '0');
  const seconds = String(rawSeconds).padStart(2, '0');

  const mins = rawHours * 60 + rawMinutes;
  const daylightSpan = Math.max(60, sunsetMinutes - sunriseMinutes);
  const solarProgress = Math.max(0, Math.min(1, (mins - sunriseMinutes) / daylightSpan));

  const sunX =
    (1 - solarProgress) * (1 - solarProgress) * 14 +
    2 * (1 - solarProgress) * solarProgress * 130 +
    solarProgress * solarProgress * 246;
  const sunY =
    (1 - solarProgress) * (1 - solarProgress) * 38 +
    2 * (1 - solarProgress) * solarProgress * -10 +
    solarProgress * solarProgress * 38;

  const dateStr = now ? dict.clock.formatDate(now) : dict.clock.today;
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

      <div
        className="clock-hero mono select-none flex items-baseline justify-center gap-2"
        aria-live="polite"
      >
        <span>
          {hours}:{minutes}
          {showSeconds ? <span className="text-[0.42em] opacity-65 ml-1">:{seconds}</span> : null}
        </span>
        {is12h ? (
          <span className="text-lg sm:text-2xl font-medium opacity-70">{period}</span>
        ) : null}
      </div>

      <p className="text-sm sm:text-base mt-1" style={{ color: 'var(--fl-text-sec)' }}>
        {dateStr} · {dict.moods[mood].greeting}
        {greetingSuffix}
      </p>
    </div>
  );
}
