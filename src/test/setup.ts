import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

const createMockCanvasContext = () => ({
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  lineCap: '',
  lineJoin: '',
  fillRect: vi.fn(),
  createRadialGradient: vi.fn().mockReturnValue({
    addColorStop: vi.fn(),
  }),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
});

window.HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(createMockCanvasContext);

class MockToneOscillator {
  frequency = { value: 0, setValueAtTime: vi.fn() };
  type = '';
  connect = vi.fn().mockReturnThis();
  start = vi.fn().mockReturnThis();
  stop = vi.fn().mockReturnThis();
  dispose = vi.fn().mockReturnThis();
}

class MockToneGain {
  gain = { value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn() };
  connect = vi.fn().mockReturnThis();
  toDestination = vi.fn().mockReturnThis();
  dispose = vi.fn().mockReturnThis();
}

vi.mock('tone', () => ({
  Oscillator: MockToneOscillator,
  Gain: MockToneGain,
  start: vi.fn().mockResolvedValue(undefined),
  now: vi.fn().mockReturnValue(0),
}));

vi.setConfig({ testTimeout: 10000 });
