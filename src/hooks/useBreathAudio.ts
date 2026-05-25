import { useRef, useCallback, useEffect } from 'react';
import * as Tone from 'tone';
import { BreathPhase } from '../types';

const useBreathAudio = () => {
  const oscillatorRef = useRef<Tone.Oscillator | null>(null);
  const gainNodeRef = useRef<Tone.Gain | null>(null);
  const isPlayingRef = useRef(false);
  const isInitializedRef = useRef(false);

  const initAudio = useCallback(async () => {
    if (isInitializedRef.current) return;

    await Tone.start();
    isInitializedRef.current = true;
  }, []);

  const playTone = useCallback(async (frequency: number, duration: number, volume: number = 0.1) => {
    await initAudio();

    const osc = new Tone.Oscillator(frequency, 'sine');
    const gain = new Tone.Gain(0).toDestination();

    osc.connect(gain);
    osc.start();

    gain.gain.setValueAtTime(0, Tone.now());
    gain.gain.linearRampToValueAtTime(volume, Tone.now() + 0.1);
    gain.gain.linearRampToValueAtTime(0, Tone.now() + duration);

    osc.stop(Tone.now() + duration + 0.1);

    setTimeout(() => {
      osc.dispose();
      gain.dispose();
    }, (duration + 0.2) * 1000);
  }, [initAudio]);

  const startAmbientSound = useCallback(async () => {
    await initAudio();
    if (isPlayingRef.current) return;

    const oscillator = new Tone.Oscillator(110, 'sine');
    const gainNode = new Tone.Gain(0.02).toDestination();

    oscillator.connect(gainNode);
    oscillator.start();

    oscillatorRef.current = oscillator;
    gainNodeRef.current = gainNode;
    isPlayingRef.current = true;
  }, [initAudio]);

  const stopAmbientSound = useCallback(() => {
    if (oscillatorRef.current) {
      oscillatorRef.current.stop();
      oscillatorRef.current.dispose();
      oscillatorRef.current = null;
    }
    if (gainNodeRef.current) {
      gainNodeRef.current.dispose();
      gainNodeRef.current = null;
    }
    isPlayingRef.current = false;
  }, []);

  const updateAudioForPhase = useCallback((phase: BreathPhase, progress: number) => {
    if (!gainNodeRef.current || !oscillatorRef.current) return;

    const baseVolume = 0.02;
    let volume = baseVolume;

    switch (phase) {
      case 'inhale':
        volume = baseVolume + progress * 0.02;
        oscillatorRef.current.frequency.setValueAtTime(
          110 + progress * 30,
          Tone.now()
        );
        break;
      case 'hold':
        volume = baseVolume + 0.02;
        break;
      case 'exhale':
        volume = baseVolume + 0.02 - progress * 0.02;
        oscillatorRef.current.frequency.setValueAtTime(
          140 - progress * 30,
          Tone.now()
        );
        break;
    }

    gainNodeRef.current.gain.setValueAtTime(volume, Tone.now());
  }, []);

  const playPhaseStart = useCallback(async (phase: BreathPhase) => {
    const frequencies: Record<BreathPhase, number> = {
      inhale: 523.25,
      hold: 659.25,
      exhale: 392.00,
    };
    await playTone(frequencies[phase], 0.3, 0.05);
  }, [playTone]);

  useEffect(() => {
    return () => {
      stopAmbientSound();
    };
  }, [stopAmbientSound]);

  return {
    startAmbientSound,
    stopAmbientSound,
    updateAudioForPhase,
    playPhaseStart,
    initAudio,
  };
};

export default useBreathAudio;
