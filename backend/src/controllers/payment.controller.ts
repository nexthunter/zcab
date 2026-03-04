import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import prisma from '../config/prisma';
import { AuthRequest } from '../middlewares/auth.middleware';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: '2025-02-24.acacia', // we will use any as a cast to avert strict type error
} as any);

export const createPaymentIntent = async (req: AuthRequest, res: Response): Promise<void> => {
    const { booking_id } = req.body;
    const customer_id = req.user?.id;

    if (!customer_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }

    try {
        const booking = await prisma.booking.findUnique({
            where: { id: booking_id },
            include: { route: true },
        });

        if (!booking) {
            res.status(404).json({ error: 'Booking not found' });
            return;
        }

        const amountInPence = Math.round(Number(booking.total_price) * 100);

        const paymentIntent = await stripe.paymentIntents.create({
            amount: amountInPence,
            currency: 'gbp',
            metadata: { booking_id: booking.id, customer_id },
        });

        await prisma.payment.create({
            data: {
                booking_id: booking.id,
                stripe_intent_id: paymentIntent.id,
                amount: booking.total_price,
                status: 'PENDING',
            },
        });

        res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const handleWebhook = async (req: Request, res: Response): Promise<void> => {
    const sig = req.headers['stripe-signature'] as string;

    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET as string);
    } catch (err: any) {
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }

    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        const booking_id = paymentIntent.metadata.booking_id;

        if (booking_id) {
            await prisma.payment.update({
                where: { booking_id },
                data: { status: 'PAID' },
            });

            await prisma.booking.update({
                where: { id: booking_id },
                data: { payment_status: 'PAID', status: 'CONFIRMED' },
            });
        }
    }

    res.json({ received: true });
};
