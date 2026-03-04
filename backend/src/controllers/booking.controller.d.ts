import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
export declare const createBooking: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getBookings: (req: AuthRequest, res: Response) => Promise<void>;
export declare const getBookingById: (req: AuthRequest, res: Response) => Promise<void>;
export declare const cancelBooking: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=booking.controller.d.ts.map