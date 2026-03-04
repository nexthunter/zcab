import { Router } from 'express';
import { body } from 'express-validator';
import { registerCustomer, login, resetPassword } from '../controllers/auth.controller';

const router = Router();

router.post(
    '/register',
    [
        body('name').notEmpty().withMessage('Name is required'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('phone').notEmpty().withMessage('Phone is required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    ],
    registerCustomer
);

router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    login
);

router.post(
    '/reset-password',
    [
        body('email').isEmail().withMessage('Valid email is required'),
        body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
    ],
    resetPassword
);

export default router;
