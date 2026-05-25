export interface Star {
  x: number;
  y: number;
  brightness: number;
  size: number;
}

export interface Constellation {
  id: string;
  name: string;
  nameCn: string;
  description: string;
  stars: Star[];
  lines: number[][];
}

export interface ConstellationListItem {
  id: string;
  name: string;
  nameCn: string;
  description?: string;
}

export type BreathPhase = 'inhale' | 'hold' | 'exhale';
