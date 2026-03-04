"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.cancelBooking = exports.getBookingById = exports.getBookings = exports.createBooking = void 0;
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const prisma_1 = __importDefault(require("../config/prisma"));
const auth_middleware_1 = require("../middlewares/auth.middleware");
const crypto_1 = require("crypto");
const createBooking = async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    const { route_id, pickup_time, passengers } = req.body;
    const customer_id = req.user?.id;
    if (!customer_id) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    try {
        const route = await prisma_1.default.route.findUnique({ where: { id: route_id } });
        if (!route) {
            res.status(404).json({ error: 'Route not found' });
            return;
        }
        const booking_ref = 'BKG-' + (0, crypto_1.randomBytes)(4).toString('hex').toUpperCase();
        const booking = await prisma_1.default.booking.create({
            data: {
                customer_id,
                route_id,
                pickup_time: new Date(pickup_time),
                passengers,
                total_price: route.price,
                booking_ref,
            },
        });
        res.status(201).json({ message: 'Booking created successfully', booking });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createBooking = createBooking;
const getBookings = async (req, res) => {
    const customer_id = req.user?.id;
    try {
        const bookings = await prisma_1.default.booking.findMany({
            where: req.user?.role === 'CUSTOMER' ? { customer_id } : {},
            include: { route: true, driver: true },
            orderBy: { created_at: 'desc' },
        });
        res.json({ bookings });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getBookings = getBookings;
const getBookingById = async (req, res) => {
    const { id } = req.params;
    try {
        const booking = await prisma_1.default.booking.findUnique({
            where: { id },
            include: { route: true, driver: true },
        });
        if (!booking) {
            res.status(404).json({ error: 'Booking not found' });
            return;
        }
        if (req.user?.role === 'CUSTOMER' && booking.customer_id !== req.user.id) {
            res.status(403).json({ error: 'Forbidden' });
            return;
        }
        res.json({ booking });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getBookingById = getBookingById;
const cancelBooking = async (req, res) => {
    const { id } = req.params;
    try {
        const booking = await prisma_1.default.booking.findUnique({ where: { id } });
        if (!booking) {
            res.status(404).json({ error: 'Booking not found' });
            return;
        }
        if (req.user?.role === 'CUSTOMER' && booking.customer_id !== req.user.id) {
            res.status(403).json({ error: 'Forbidden' });
            return;
        }
        // Checking for 24hours policy
        const hoursDifference = (booking.pickup_time.getTime() - new Date().getTime()) / 36e5;
        let refundAmount = Number(booking.total_price);
        if (hoursDifference < 12) {
            refundAmount = 0;
        }
        else if (hoursDifference < 24) {
            refundAmount = refundAmount * 0.5;
        }
        // Update booking status
        await prisma_1.default.booking.update({
            where: { id },
            data: { status: 'CANCELLED' },
        });
        await prisma_1.default.cancellation.create({
            data: {
                booking_id: id,
                reason: 'Customer requested',
                cancelled_by: req.user?.role || 'UNKNOWN',
                refund_amount: refundAmount,
            }
        });
        res.json({ message: 'Booking cancelled', refundAmount });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.cancelBooking = cancelBooking;
//# sourceMappingURL=booking.controller.js.map