'use client';

import { useCallback, useEffect, useRef } from 'react';

type SoundType = 'CLEAN' | 'ALERT' | 'NOTIFICATION' | 'START';

export function useAudio() {
  const audioCtx = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Lazy init audio context on first user interaction is usually better, 
    // but we'll set up a trigger function here.
  }, []);

  const playSound = useCallback((type: SoundType) => {
    if (!audioCtx.current) {
      audioCtx.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    const ctx = audioCtx.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;

    switch (type) {
      case 'CLEAN':
        // High-pitched "sparkle" sound
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, now);
        oscillator.frequency.exponentialRampToValueAtTime(1760, now + 0.1);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        break;
      case 'ALERT':
        // Low-pitched warning pulse
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(110, now);
        oscillator.frequency.linearRampToValueAtTime(55, now + 0.5);
        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.linearRampToValueAtTime(0.01, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);
        break;
      case 'NOTIFICATION':
        // Friendly double-beep
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(440, now);
        oscillator.frequency.setValueAtTime(880, now + 0.1);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
        break;
      case 'START':
        // Harmonic rise
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(220, now);
        oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.5);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);
        break;
    }
  }, []);

  return { playSound };
}
