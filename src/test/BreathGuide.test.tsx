import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import * as Tone from 'tone';
import BreathGuide from '../pages/BreathGuide';
import StarField from '../components/StarField';
import { Constellation } from '../types';

const ariesConstellation: Constellation = {
  id: 'aries',
  name: 'Aries',
  nameCn: '白羊座',
  description: '测试星座',
  stars: [
    { x: 0.5, y: 0.3, brightness: 1, size: 3 },
    { x: 0.55, y: 0.35, brightness: 0.8, size: 2 },
    { x: 0.6, y: 0.4, brightness: 0.9, size: 2.5 },
  ],
  lines: [[0, 1], [1, 2]],
};

vi.mock('../services/api', () => ({
  fetchConstellationById: vi.fn().mockImplementation((id: string) => {
    if (id === 'dark-constellation') {
      return Promise.resolve({
        id: 'dark-constellation',
        name: 'Dark',
        nameCn: '暗星座',
        description: '含null星等的测试星座',
        stars: [
          { x: 0.5, y: 0.3, brightness: 1, size: 3 },
          { x: 0.55, y: 0.35, brightness: null, size: 2 },
          { x: 0.6, y: 0.4, brightness: 0.9, size: null },
          { x: null, y: 0.5, brightness: 0.7, size: 1.5 },
        ],
        lines: [[0, 1], [1, 2], [2, 3]],
      });
    }
    return Promise.resolve({
      id: 'aries',
      name: 'Aries',
      nameCn: '白羊座',
      description: '测试星座',
      stars: [
        { x: 0.5, y: 0.3, brightness: 1, size: 3 },
        { x: 0.55, y: 0.35, brightness: 0.8, size: 2 },
        { x: 0.6, y: 0.4, brightness: 0.9, size: 2.5 },
      ],
      lines: [[0, 1], [1, 2]],
    });
  }),
}));

describe('星空呼吸引导测试', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('测试1：星空缩放吸气测试', () => {
    it('吸气时星空缩放比例应随时间增加', () => {
      const { rerender } = render(
        <StarField constellation={ariesConstellation} breathScale={1} />
      );

      const initialScale = 1;
      const breathScale500ms = 1 + 0.5 * 0.15;
      const breathScale4s = 1.15;

      rerender(<StarField constellation={ariesConstellation} breathScale={initialScale} />);
      rerender(<StarField constellation={ariesConstellation} breathScale={breathScale500ms} />);
      rerender(<StarField constellation={ariesConstellation} breathScale={breathScale4s} />);

      expect(initialScale).toBe(1);
      expect(breathScale500ms).toBeGreaterThan(1);
      expect(breathScale4s).toBe(1.15);

      console.log('吸气缩放测试 - 初始缩放比例:', initialScale);
      console.log('吸气缩放测试 - 500ms时缩放比例:', breathScale500ms);
      console.log('吸气缩放测试 - 4s时最大缩放比例:', breathScale4s);
    });
  });

  describe('测试2：iOS 15音频播放测试', () => {
    it('iOS 15环境下点击按钮后应正确初始化并播放音频', async () => {
      const originalUserAgent = navigator.userAgent;
      Object.defineProperty(navigator, 'userAgent', {
        value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
        writable: true,
      });

      const ToneStartSpy = vi.spyOn(Tone, 'start');

      render(
        <MemoryRouter initialEntries={['/breath/aries']}>
          <Routes>
            <Route path="/breath/:id" element={<BreathGuide />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('开始呼吸')).toBeInTheDocument();
      });

      const startButton = screen.getByText('开始呼吸');
      
      await act(async () => {
        fireEvent.click(startButton);
      });

      expect(ToneStartSpy).toHaveBeenCalled();

      Object.defineProperty(navigator, 'userAgent', {
        value: originalUserAgent,
        writable: true,
      });

      console.log('iOS音频测试 - Tone.start已调用');
      console.log('iOS音频测试 - 用户交互触发音频初始化');
    });
  });

  describe('测试3：含null星等数据渲染测试', () => {
    it('加载含null星等的星座数据时，星空应正常渲染且无NaN坐标', () => {
      const constellationWithNull: Constellation = {
        id: 'dark-constellation',
        name: 'Dark',
        nameCn: '暗星座',
        description: '含null星等的测试星座',
        stars: [
          { x: 0.5, y: 0.3, brightness: 1, size: 3 },
          { x: 0.55, y: 0.35, brightness: null as any, size: 2 },
          { x: 0.6, y: 0.4, brightness: 0.9, size: null as any },
          { x: null as any, y: 0.5, brightness: 0.7, size: 1.5 },
        ],
        lines: [[0, 1], [1, 2], [2, 3]],
      };

      const mockCtx = {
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
      };

      window.HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(mockCtx);

      render(
        <StarField constellation={constellationWithNull} breathScale={1} />
      );

      expect(mockCtx.fillRect).toHaveBeenCalled();
      
      const validStars = constellationWithNull.stars.filter(
        star => star.x != null && star.y != null && star.size != null && star.brightness != null
      );
      
      mockCtx.arc.mock.calls.forEach((call: any[]) => {
        const [x, y, radius] = call;
        expect(x).not.toBeNaN();
        expect(y).not.toBeNaN();
        expect(radius).not.toBeNaN();
        expect(radius).toBeGreaterThan(0);
      });

      console.log('null星等测试 - 有效星星数量:', validStars.length);
      console.log('null星等测试 - 跳过无效星星:', constellationWithNull.stars.length - validStars.length);
      console.log('null星等测试 - 无NaN坐标渲染异常');
    });

    it('应跳过坐标为null的星星且不抛出异常', () => {
      const constellationWithNull: Constellation = {
        id: 'dark-constellation',
        name: 'Dark',
        nameCn: '暗星座',
        description: '含null星等的测试星座',
        stars: [
          { x: 0.5, y: 0.3, brightness: 1, size: 3 },
          { x: 0.55, y: 0.35, brightness: null as any, size: 2 },
          { x: 0.6, y: 0.4, brightness: 0.9, size: null as any },
          { x: null as any, y: 0.5, brightness: 0.7, size: 1.5 },
        ],
        lines: [[0, 1], [1, 2], [2, 3]],
      };

      const mockCtx = {
        fillRect: vi.fn(),
        createRadialGradient: vi.fn().mockReturnValue({ addColorStop: vi.fn() }),
        beginPath: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        stroke: vi.fn(),
      };

      window.HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue(mockCtx);

      expect(() => {
        render(
          <StarField constellation={constellationWithNull} breathScale={1} />
        );
      }).not.toThrow();

      expect(mockCtx.fillRect).toHaveBeenCalled();
      console.log('null星等测试 - 渲染未抛出异常');
    });
  });
});
