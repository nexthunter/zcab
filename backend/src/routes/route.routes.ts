import { Router } from 'express';
import { body } from 'express-validator';
import { createRoute, getRoutes, updateRoute, deleteRoute, getRoutePrice } from '../controllers/route.controller';
import { authenticateToken, requireRole } from '../middlewares/auth.middleware';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getRoutes);
router.get('/:id/price', getRoutePrice);

router.use(authenticateToken);

router.post(
    '/',
    requireRole([Role.ADMIN]),
    [
        body('name').notEmpty(),
        body('origin').notEmpty(),
        body('destination').notEmpty(),
        body('distance_km').isNumeric(),
        body('price').isNumeric(),
        body('vehicle_type').notEmpty(),
    ],
    createRoute
);

router.patch('/:id', requireRole([Role.ADMIN]), updateRoute);
router.delete('/:id', requireRole([Role.ADMIN]), deleteRoute);

export default router;
