"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleWebhook = exports.createPaymentIntent = void 0;
const express_1 = require("express");
const stripe_1 = __importDefault(require("stripe"));
const prisma_1 = __importDefault(require("../config/prisma"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-01-27.acacia',
});
const createPaymentIntent = async (req, res) => {
    const { booking_id } = req.body;
    const customer_id = req.user?.id;
    if (!customer_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    try {
        const booking = await prisma_1.default.booking.findUnique({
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
        await prisma_1.default.payment.create({
            data: {
                booking_id: booking.id,
                stripe_intent_id: paymentIntent.id,
                amount: booking.total_price,
                status: 'PENDING',
            },
        });
        res.json({ clientSecret: paymentIntent.client_secret });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};
exports.createPaymentIntent = createPaymentIntent;
const handleWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;
    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    }
    catch (err) {
        res.status(400).send(`Webhook Error: ${err.message}`);
        return;
    }
    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const booking_id = paymentIntent.metadata.booking_id;
        if (booking_id) {
            await prisma_1.default.payment.update({
                where: { booking_id },
                data: { status: 'PAID' },
            });
            await prisma_1.default.booking.update({
                where: { id: booking_id },
                data: { payment_status: 'PAID', status: 'CONFIRMED' },
            });
        }
    }
    res.json({ received: true });
};
exports.handleWebhook = handleWebhook;
//# sourceMappingURL=payment.controller.js.map