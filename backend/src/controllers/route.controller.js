"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRoutePrice = exports.deleteRoute = exports.updateRoute = exports.getRoutes = exports.createRoute = void 0;
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const prisma_1 = __importDefault(require("../config/prisma"));
const createRoute = async (req, res) => {
    const errors = (0, express_validator_1.validationResult)(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }
    const { name, origin, destination, distance_km, price, vehicle_type } = req.body;
    try {
        const route = await prisma_1.default.route.create({
            data: {
                name,
                origin,
                destination,
                distance_km,
                price,
                vehicle_type,
            },
        });
        res.status(201).json({ message: 'Route created successfully', route });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.createRoute = createRoute;
const getRoutes = async (req, res) => {
    try {
        const routes = await prisma_1.default.route.findMany({
            where: { is_active: true },
        });
        res.json({ routes });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getRoutes = getRoutes;
const updateRoute = async (req, res) => {
    const { id } = req.params;
    const { name, origin, destination, distance_km, price, vehicle_type, is_active } = req.body;
    try {
        const route = await prisma_1.default.route.update({
            where: { id },
            data: {
                name, origin, destination, distance_km, price, vehicle_type, is_active
            },
        });
        res.json({ message: 'Route updated successfully', route });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.updateRoute = updateRoute;
const deleteRoute = async (req, res) => {
    const { id } = req.params;
    try {
        await prisma_1.default.route.delete({
            where: { id },
        });
        res.json({ message: 'Route deleted successfully' });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.deleteRoute = deleteRoute;
const getRoutePrice = async (req, res) => {
    const { id } = req.params;
    try {
        const route = await prisma_1.default.route.findUnique({
            where: { id },
            select: { price: true, vehicle_type: true },
        });
        if (!route) {
            res.status(404).json({ error: 'Route not found' });
            return;
        }
        res.json({ price: route.price, vehicle_type: route.vehicle_type });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.getRoutePrice = getRoutePrice;
//# sourceMappingURL=route.controller.js.map