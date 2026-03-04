"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Clock, CheckCircle, XCircle, ChevronRight } from 'lucide-react';

interface Booking {
    id: string;
    customer: { name: string; email: string };
    driver?: { name: string } | null;
    route: { name: string; origin: string; destination: string };
    total_price: string;
    status: string;
    payment_status: string;
    created_at: string;
}

export default function BookingsPage() {
    const { data: bookings, isLoading } = useQuery({
        queryKey: ['admin-bookings'],
        queryFn: async () => {
            const res = await api.get('/bookings');
            // Force fetching all bookings across the platform for Admin via explicit flag (must be supported by backend)
            return res.data.bookings;
        }
    });

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'COMPLETED': return <CheckCircle size={16} className="text-green-500" />;
            case 'CANCELLED': return <XCircle size={16} className="text-red-500" />;
            default: return <Clock size={16} className="text-amber-500" />;
        }
    };

    if (isLoading) return <div className="p-4">Loading bookings...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Manage Bookings</h1>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID / Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route Details</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status & Payment</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {bookings?.map((booking: Booking) => (
                            <tr key={booking.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">#{booking.id.substring(0, 6).toUpperCase()}</div>
                                    <div className="text-xs text-gray-500">{new Date(booking.created_at).toLocaleDateString()}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-900">{booking.customer?.name || 'Unknown'}</div>
                                    <div className="text-xs text-gray-500">{booking.customer?.email}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{booking.route?.name}</div>
                                    <div className="text-xs text-gray-500">{booking.route?.origin} → {booking.route?.destination}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {booking.driver?.name || <span className="text-amber-600 font-medium">Unassigned</span>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center gap-2 mb-1">
                                        {getStatusIcon(booking.status)}
                                        <span className="text-sm font-medium text-gray-900">{booking.status}</span>
                                    </div>
                                    <div className="text-xs text-gray-500">Payment: <span className="font-medium text-gray-700">{booking.payment_status}</span></div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                    <button className="text-blue-600 hover:text-blue-900 inline-flex items-center">
                                        View <ChevronRight size={16} className="ml-1" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {(!bookings || bookings.length === 0) && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No bookings found in the system.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
