import express, { type Request, type Response } from 'express';
import { getAllConstellations, getConstellationById } from '../controllers/constellationController';

const router = express.Router();

router.get('/', (_req: Request, res: Response) => {
  const constellations = getAllConstellations();
  res.json({ data: constellations });
});

router.get('/:id', (req: Request, res: Response) => {
  const constellation = getConstellationById(req.params.id);
  if (!constellation) {
    return res.status(404).json({ error: 'Constellation not found' });
  }
  res.json({ data: constellation });
});

export default router;
