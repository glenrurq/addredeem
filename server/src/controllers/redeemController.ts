import { Request, Response } from 'express';
import { z } from 'zod';

const schema = z.object({
  userId: z.string().min(1),
  rewardId: z.string().min(1),
  pointsCost: z.number().int().positive()
});

export async function createRedeemRequest(req: Request, res: Response) {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ ok: false, error: parsed.error.flatten() });

  // TODO: validar puntos del usuario, límites, antifraude y guardar en DB (Prisma)
  return res.json({ ok: true, status: 'PENDING' });
}
