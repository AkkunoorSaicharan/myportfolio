import { Router } from 'express';
import { getDbStatus } from '../config/db.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDbStatus();
  res.json({
    ok: true,
    service: 'saicharan-portfolio-api',
    db,
    timestamp: new Date().toISOString(),
  });
});

export default router;
