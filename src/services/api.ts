import { Constellation, ConstellationListItem } from '../types';
import { offlineConstellations } from '../data/offlineConstellations';

const API_BASE = '/api';

export const fetchConstellations = async (): Promise<ConstellationListItem[]> => {
  try {
    const response = await fetch(`${API_BASE}/constellations`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.warn('Using offline fallback for constellations list');
    return offlineConstellations.map(c => ({
      id: c.id,
      name: c.name,
      nameCn: c.nameCn,
    }));
  }
};

export const fetchConstellationById = async (id: string): Promise<Constellation> => {
  try {
    const response = await fetch(`${API_BASE}/constellations/${id}`);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return data.data;
  } catch (error) {
    console.warn(`Using offline fallback for constellation: ${id}`);
    const constellation = offlineConstellations.find(c => c.id === id);
    if (!constellation) {
      throw new Error(`Constellation ${id} not found in offline data`);
    }
    return constellation;
  }
};
