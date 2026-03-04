import { Router } from 'express';
import { body } from 'express-validator';
import { createBooking, getBookings, getBookingById, cancelBooking } from '../controllers/booking.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.post(
    '/',
    [
        body('route_id').notEmpty(),
        body('pickup_time').isISO8601(),
        body('passengers').isInt({ min: 1, max: 8 }),
    ],
    createBooking
);

router.get('/', getBookings);
router.get('/:id', getBookingById);
router.post('/:id/cancel', cancelBooking);

export default router;
