import { useRef, useEffect } from 'react';
import { Constellation } from '../types';
import useStarAnimation from '../hooks/useStarAnimation';

interface StarFieldProps {
  constellation: Constellation;
  breathScale: number;
  onFrame?: (time: number) => void;
}

const StarField = ({ constellation, breathScale, onFrame }: StarFieldProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { start, stop } = useStarAnimation(canvasRef, {
    constellation,
    breathScale,
    onFrame,
  });

  useEffect(() => {
    start();

    return () => {
      stop();
    };
  }, [start, stop]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0"
      style={{ background: '#0a0a1a' }}
    />
  );
};

export default StarField;
