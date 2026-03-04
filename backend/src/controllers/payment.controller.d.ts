import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
export declare const createPaymentIntent: (req: AuthRequest, res: Response) => Promise<void>;
export declare const handleWebhook: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=payment.controller.d.ts.map