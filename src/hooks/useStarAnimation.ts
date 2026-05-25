import { useEffect, useRef, useCallback } from 'react';
import { Constellation } from '../types';

interface BackgroundStar {
  x: number;
  y: number;
  size: number;
  brightness: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface UseStarAnimationOptions {
  constellation: Constellation;
  breathScale: number;
  onFrame?: (time: number) => void;
}

const useStarAnimation = (
  canvasRef: React.RefObject<HTMLCanvasElement>,
  { constellation, breathScale, onFrame }: UseStarAnimationOptions
) => {
  const animationFrameRef = useRef<number | null>(null);
  const backgroundStarsRef = useRef<BackgroundStar[]>([]);
  const timeRef = useRef(0);
  const isRunningRef = useRef(false);

  const initBackgroundStars = useCallback(() => {
    const stars: BackgroundStar[] = [];
    for (let i = 0; i < 200; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.5 + 0.3,
        twinkleSpeed: Math.random() * 2 + 1,
        twinkleOffset: Math.random() * Math.PI * 2,
      });
    }
    backgroundStarsRef.current = stars;
  }, []);

  const renderFrame = useCallback((ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    timeRef.current += 0.016;
    const time = timeRef.current;

    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const gradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) * 0.6
    );
    gradient.addColorStop(0, 'rgba(79, 70, 229, 0.1)');
    gradient.addColorStop(0.5, 'rgba(6, 182, 212, 0.05)');
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const baseScale = Math.min(canvas.width, canvas.height) * 0.6;
    const currentScale = baseScale * breathScale;

    backgroundStarsRef.current.forEach((star) => {
      const twinkle = Math.sin(time * star.twinkleSpeed + star.twinkleOffset) * 0.3 + 0.7;
      const starX = centerX + (star.x - 0.5) * baseScale * breathScale * 1.2;
      const starY = centerY + (star.y - 0.5) * baseScale * breathScale * 1.2;

      ctx.beginPath();
      ctx.arc(starX, starY, star.size * breathScale, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness * twinkle})`;
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    constellation.lines.forEach((line) => {
      const star1 = constellation.stars[line[0]];
      const star2 = constellation.stars[line[1]];

      if (
        star1 && star2 &&
        star1.x != null && star1.y != null &&
        star2.x != null && star2.y != null
      ) {
        const x1 = centerX + (star1.x - 0.5) * currentScale;
        const y1 = centerY + (star1.y - 0.5) * currentScale;
        const x2 = centerX + (star2.x - 0.5) * currentScale;
        const y2 = centerY + (star2.y - 0.5) * currentScale;

        if (!isNaN(x1) && !isNaN(y1) && !isNaN(x2) && !isNaN(y2)) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
    });

    constellation.stars.forEach((star) => {
      if (
        star.x == null || star.y == null ||
        star.size == null || star.brightness == null
      ) {
        return;
      }

      const x = centerX + (star.x - 0.5) * currentScale;
      const y = centerY + (star.y - 0.5) * currentScale;
      const size = Math.max(0.5, star.size) * breathScale * 2;
      const brightness = Math.min(1, Math.max(0.1, star.brightness));

      if (isNaN(x) || isNaN(y) || isNaN(size)) {
        return;
      }

      const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
      glowGradient.addColorStop(0, `rgba(139, 92, 246, ${brightness * 0.5})`);
      glowGradient.addColorStop(0.5, `rgba(139, 92, 246, ${brightness * 0.2})`);
      glowGradient.addColorStop(1, 'transparent');

      ctx.beginPath();
      ctx.arc(x, y, size * 3, 0, Math.PI * 2);
      ctx.fillStyle = glowGradient;
      ctx.fill();

      const coreGradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      coreGradient.addColorStop(0, '#ffffff');
      coreGradient.addColorStop(0.3, '#e0e7ff');
      coreGradient.addColorStop(1, '#818cf8');

      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fillStyle = coreGradient;
      ctx.fill();
    });

    if (onFrame) {
      onFrame(time);
    }
  }, [constellation, breathScale, onFrame]);

  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    renderFrame(ctx, canvas);

    if (isRunningRef.current) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [canvasRef, renderFrame]);

  const start = useCallback(() => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;

    if (backgroundStarsRef.current.length === 0) {
      initBackgroundStars();
    }

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    animate();
  }, [animate, canvasRef, initBackgroundStars]);

  const stop = useCallback(() => {
    isRunningRef.current = false;

    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    timeRef.current = 0;
    backgroundStarsRef.current = [];
  }, [stop]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [canvasRef]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    start,
    stop,
    reset,
    isRunning: isRunningRef.current,
  };
};

export default useStarAnimation;
