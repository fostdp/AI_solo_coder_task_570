import { BreathPhase } from '../types';

interface BreathIndicatorProps {
  phase: BreathPhase;
  progress: number;
}

const phaseText: Record<BreathPhase, string> = {
  inhale: '吸气',
  hold: '屏气',
  exhale: '呼气',
};

const phaseColors: Record<BreathPhase, string> = {
  inhale: 'from-cyan-400 to-blue-500',
  hold: 'from-purple-400 to-pink-500',
  exhale: 'from-emerald-400 to-teal-500',
};

const BreathIndicator = ({ phase, progress }: BreathIndicatorProps) => {
  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none">
      <div className="relative">
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-r ${phaseColors[phase]} opacity-20 blur-3xl transition-all duration-1000`}
          style={{
            transform: `scale(${0.8 + progress * 0.4})`,
          }}
        />

        <div className="relative">
          <svg width="200" height="200" className="transform -rotate-90">
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4"
            />
            <circle
              cx="100"
              cy="100"
              r="90"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 90}`}
              strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress)}`}
              className="transition-all duration-100"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-white mb-2">
              {phaseText[phase]}
            </div>
            <div className="text-lg text-gray-300">
              {phase === 'inhale' && '4秒'}
              {phase === 'hold' && '2秒'}
              {phase === 'exhale' && '6秒'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreathIndicator;
