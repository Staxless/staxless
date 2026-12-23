import type { NextFunction, Request, Response } from 'express';
import { Router } from 'express';

const router = Router();

router.get(
  '/health',
  (_req: Request, res: Response, _next: NextFunction): void => {
    const healthcheck = {
      uptime: process.uptime(),
      message: 'OK',
      timestamp: new Date().toISOString(),
    };

    res.status(200).json(healthcheck);
  }
);

export default router;
