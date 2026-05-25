import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Constellation } from '../types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, '../data/constellations.json');

let constellations: Constellation[] = [];

try {
  const data = fs.readFileSync(dataPath, 'utf-8');
  constellations = JSON.parse(data);
} catch (error) {
  console.error('Error loading constellations data:', error);
}

export const getAllConstellations = () => {
  return constellations.map(c => ({
    id: c.id,
    name: c.name,
    nameCn: c.nameCn,
    description: c.description
  }));
};

export const getConstellationById = (id: string) => {
  return constellations.find(c => c.id === id);
};
