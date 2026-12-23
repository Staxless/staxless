import type { Request, Response } from 'express';
import { Router } from 'express';

const router = Router();

router.get('/', (_req: Request, res: Response): void => {
  res.json({
    service: 'template-service',
    version: '1.0.0',
    status: 'running',
  });
});

router.get('/example', (_req: Request, res: Response): void => {
  res.json({
    message: 'This is an example endpoint. Replace with your own routes.',
  });
});

router.post('/example', (req: Request, res: Response): void => {
  const { data } = req.body;
  res.status(201).json({
    message: 'Created',
    data,
  });
});

export default router;
