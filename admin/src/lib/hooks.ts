"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useRoutes = () => {
    return useQuery({
        queryKey: ['routes'],
        queryFn: async () => {
            const res = await api.get('/routes');
            return res.data;
        }
    });
};

export const useBookings = () => {
    return useQuery({
        queryKey: ['bookings'],
        queryFn: async () => {
            const res = await api.get('/bookings');
            return res.data;
        }
    });
};
