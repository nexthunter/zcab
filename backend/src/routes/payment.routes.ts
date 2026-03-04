import { Router } from 'express';
import express from 'express';
import { createPaymentIntent, handleWebhook } from '../controllers/payment.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/intent', authenticateToken, createPaymentIntent);

// Webhook requires raw body
router.post('/webhook', express.raw({ type: 'application/json' }), handleWebhook);

export default router;
