import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StarField from '../components/StarField';
import BreathIndicator from '../components/BreathIndicator';
import useBreathAudio from '../hooks/useBreathAudio';
import { Constellation, BreathPhase } from '../types';
import { fetchConstellationById } from '../services/api';

const PHASE_DURATIONS: Record<BreathPhase, number> = {
  inhale: 4,
  hold: 2,
  exhale: 6,
};

const BreathGuide = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [constellation, setConstellation] = useState<Constellation | null>(null);
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isStarted, setIsStarted] = useState(false);

  const {
    startAmbientSound,
    stopAmbientSound,
    updateAudioForPhase,
    playPhaseStart,
    initAudio,
  } = useBreathAudio();

  useEffect(() => {
    const loadConstellation = async () => {
      if (!id) return;
      try {
        const data = await fetchConstellationById(id);
        setConstellation(data);
      } catch (error) {
        console.error('Failed to load constellation:', error);
      } finally {
        setLoading(false);
      }
    };

    loadConstellation();
  }, [id]);

  const breathScale = 1 + (phase === 'inhale' ? progress * 0.15 : (1 - progress) * 0.15);

  useEffect(() => {
    if (!isStarted) return;

    let startTime = Date.now();
    let currentPhase: BreathPhase = phase;
    let animationId: number;

    const updateBreath = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const duration = PHASE_DURATIONS[currentPhase];
      const newProgress = Math.min(elapsed / duration, 1);

      setProgress(newProgress);

      if (!isMuted) {
        updateAudioForPhase(currentPhase, newProgress);
      }

      if (elapsed >= duration) {
        const phases: BreathPhase[] = ['inhale', 'hold', 'exhale'];
        const currentIndex = phases.indexOf(currentPhase);
        const nextPhase = phases[(currentIndex + 1) % phases.length];
        currentPhase = nextPhase;
        setPhase(nextPhase);
        startTime = Date.now();

        if (!isMuted) {
          playPhaseStart(nextPhase);
        }
      }

      animationId = requestAnimationFrame(updateBreath);
    };

    animationId = requestAnimationFrame(updateBreath);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isStarted, isMuted, phase, updateAudioForPhase, playPhaseStart]);

  const handleStart = useCallback(async () => {
    await initAudio();
    setIsStarted(true);
    if (!isMuted) {
      startAmbientSound();
      playPhaseStart('inhale');
    }
  }, [initAudio, isMuted, startAmbientSound, playPhaseStart]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newMuted = !prev;
      if (newMuted) {
        stopAmbientSound();
      } else if (isStarted) {
        startAmbientSound();
      }
      return newMuted;
    });
  }, [isStarted, startAmbientSound, stopAmbientSound]);

  const handleBack = useCallback(() => {
    stopAmbientSound();
    navigate('/');
  }, [navigate, stopAmbientSound]);

  useEffect(() => {
    return () => {
      stopAmbientSound();
    };
  }, [stopAmbientSound]);

  if (loading || !constellation) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-pulse text-4xl mb-4">✨</div>
          <p className="text-white text-xl">正在加载星空...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 overflow-hidden">
      <StarField constellation={constellation} breathScale={breathScale} />

      {isStarted && <BreathIndicator phase={phase} progress={progress} />}

      <div className="relative z-20">
        <div className="fixed top-0 left-0 right-0 p-6 flex justify-between items-center">
          <button
            onClick={handleBack}
            className="flex items-center text-white/80 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回
          </button>

          <div className="text-center">
            <h2 className="text-2xl font-bold text-white">{constellation.nameCn}</h2>
            <p className="text-sm text-gray-400">{constellation.name}</p>
          </div>

          <button
            onClick={handleToggleMute}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
          >
            {isMuted ? (
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            )}
          </button>
        </div>

        {!isStarted && (
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="mb-8">
                <h1 className="text-4xl font-bold text-white mb-4">准备好开始了吗？</h1>
                <p className="text-xl text-gray-300">跟随星光的节奏，开始你的冥想之旅</p>
              </div>

              <button
                onClick={handleStart}
                className="group relative px-12 py-4 rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 text-white text-xl font-semibold shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all duration-300 hover:scale-105"
              >
                <span className="relative z-10">开始呼吸</span>
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
              </button>

              <div className="mt-12 flex justify-center gap-8 text-sm text-gray-400">
                <div className="text-center">
                  <div className="text-2xl font-bold text-cyan-400 mb-1">4秒</div>
                  <div>吸气</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-400 mb-1">2秒</div>
                  <div>屏气</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-emerald-400 mb-1">6秒</div>
                  <div>呼气</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BreathGuide;
