'use client';

import type { CSSProperties } from 'react';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { FocusAudioEngine } from '@/lib/audio-engine';
import type { SoundscapeId } from '@/lib/types';

interface FocusAudioCapsuleProps {
  visible: boolean;
  audioVolume: number;
  onNotify: (message: string) => void;
}

const SOUNDSCAPES: Array<{ id: SoundscapeId; label: string }> = [
  { id: 'rain', label: 'Mưa nhẹ' },
  { id: 'wind', label: 'Gió sáng' },
  { id: 'brown', label: 'Brown Noise' },
  { id: null, label: 'Âm thanh' },
];

export function FocusAudioCapsule({ visible, audioVolume, onNotify }: FocusAudioCapsuleProps) {
  const audioRef = useRef<FocusAudioEngine | null>(null);
  const [soundIndex, setSoundIndex] = useState(3);
  const [pomoSec, setPomoSec] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);

  useEffect(() => {
    const engine = new FocusAudioEngine();
    audioRef.current = engine;
    return () => {
      engine.dispose();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    audioRef.current?.setVolume(audioVolume);
  }, [audioVolume]);

  useEffect(() => {
    if (!pomoRunning) return;
    const intervalId = window.setInterval(() => {
      setPomoSec((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          onNotify('Hoàn thành phiên Pomodoro 25 phút!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [pomoRunning, onNotify]);

  if (!visible) return null;

  const currentSound = SOUNDSCAPES[soundIndex];
  const isPlaying = currentSound.id !== null;
  const formattedTime = `${String(Math.floor(pomoSec / 60)).padStart(2, '0')}:${String(pomoSec % 60).padStart(2, '0')}`;

  const handleCycleSound = () => {
    const nextIdx = (soundIndex + 1) % SOUNDSCAPES.length;
    const next = SOUNDSCAPES[nextIdx];
    setSoundIndex(nextIdx);

    if (next.id) {
      const ok = audioRef.current?.start(next.id, audioVolume);
      if (ok) {
        onNotify(`Đang phát: ${next.label}`);
      } else {
        onNotify('Trình duyệt không hỗ trợ Web Audio');
      }
    } else {
      audioRef.current?.stop();
      onNotify('Đã tắt Focus Audio');
    }
  };

  const handleResetPomo = () => {
    setPomoRunning(false);
    setPomoSec(25 * 60);
  };

  return (
    <div
      className={`fl-glass rounded-full px-3.5 py-2 flex items-center gap-3 text-xs ${isPlaying ? 'audio-on' : ''}`}
    >
      <button
        type="button"
        onClick={handleCycleSound}
        className="flex items-center gap-2 cursor-pointer hover:opacity-90"
        title="Đổi âm thanh nền Focus (Web Audio)"
      >
        <span className="flex items-end gap-0.5 h-4" aria-hidden="true">
          <span className="eq-b" style={{ '--d': '0.55s' } as CSSProperties} />
          <span className="eq-b" style={{ '--d': '0.82s' } as CSSProperties} />
          <span className="eq-b" style={{ '--d': '0.64s' } as CSSProperties} />
        </span>
        <span style={{ color: 'var(--fl-text-pri)' }}>{currentSound.label}</span>
      </button>

      <span className="w-px h-4" style={{ background: 'var(--fl-border)' }} />

      <div className="flex items-center gap-2">
        <span className="mono font-medium" style={{ color: 'var(--fl-text-pri)' }}>
          {formattedTime}
        </span>
        <button
          type="button"
          onClick={() => setPomoRunning((prev) => !prev)}
          className="px-2.5 py-1 rounded-full font-medium cursor-pointer"
          style={{
            background: pomoRunning ? 'var(--fl-pill-hover)' : 'var(--fl-accent)',
            color: pomoRunning ? 'var(--fl-text-pri)' : 'var(--fl-on-accent)',
          }}
        >
          {pomoRunning ? 'Dừng' : 'Focus'}
        </button>
        <button
          type="button"
          onClick={handleResetPomo}
          className="p-1 rounded-full hover:bg-white/10 cursor-pointer"
          style={{ color: 'var(--fl-text-sec)' }}
          aria-label="Đặt lại Pomodoro 25 phút"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
