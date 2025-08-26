import { Router } from 'express';
import { createRedeemRequest } from '../controllers/redeemController';
const router = Router();

router.post('/', createRedeemRequest); // POST /api/redeem

export default router;
