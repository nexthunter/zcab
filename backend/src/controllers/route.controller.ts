import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import prisma from '../config/prisma';

export const createRoute = async (req: Request, res: Response): Promise<void> => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
    }

    const { name, origin, destination, distance_km, price, vehicle_type } = req.body;

    try {
        const route = await prisma.route.create({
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
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getRoutes = async (req: Request, res: Response): Promise<void> => {
    try {
        const routes = await prisma.route.findMany({
            where: { is_active: true },
        });
        res.json({ routes });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const updateRoute = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;
    const { name, origin, destination, distance_km, price, vehicle_type, is_active } = req.body;

    try {
        const route = await prisma.route.update({
            where: { id },
            data: {
                name, origin, destination, distance_km, price, vehicle_type, is_active
            },
        });
        res.json({ message: 'Route updated successfully', route });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const deleteRoute = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;

    try {
        await prisma.route.delete({
            where: { id },
        });
        res.json({ message: 'Route deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getRoutePrice = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id as string;

    try {
        const route = await prisma.route.findUnique({
            where: { id },
            select: { price: true, vehicle_type: true },
        });

        if (!route) {
            res.status(404).json({ error: 'Route not found' });
            return;
        }

        res.json({ price: route.price, vehicle_type: route.vehicle_type });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
