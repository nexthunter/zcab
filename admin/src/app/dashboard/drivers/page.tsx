"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ShieldCheck, User, Phone, Mail } from 'lucide-react';

interface VehicleInfo {
    make: string;
    model: string;
    plate: string;
}

interface UserDriver {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    driver_profile: {
        vehicle_info: VehicleInfo;
        is_verified: boolean;
    } | null;
    created_at: string;
}

export default function DriversPage() {
    const { data: drivers, isLoading } = useQuery({
        queryKey: ['admin-drivers'],
        queryFn: async () => {
            // NOTE: Expecting an API route like GET /api/users?role=DRIVER
            // For now we'll mock the response structure as the explicit users API isn't built out in backend yet
            try {
                const res = await api.get('/users?role=DRIVER');
                return res.data.users;
            } catch {
                return []; // Fallback for demonstration
            }
        }
    });

    if (isLoading) return <div className="p-4">Loading drivers...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Driver Partners</h1>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Driver Info</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle Details</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Verification</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Joined</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {drivers?.map((driver: UserDriver) => (
                            <tr key={driver.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-full flex items-center justify-center">
                                            <User size={20} className="text-gray-500" />
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{driver.name}</div>
                                            <div className="text-xs text-gray-500">ID: {driver.id.substring(0, 8)}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900 mb-1"><Mail size={14} className="mr-2 text-gray-400" /> {driver.email}</div>
                                    <div className="flex items-center text-xs text-gray-500"><Phone size={14} className="mr-2 text-gray-400" /> {driver.phone || 'N/A'}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {driver.driver_profile ? (
                                        <>
                                            <div className="text-sm font-medium text-gray-900">{driver.driver_profile.vehicle_info.make} {driver.driver_profile.vehicle_info.model}</div>
                                            <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 inline-block rounded mt-1">{driver.driver_profile.vehicle_info.plate}</div>
                                        </>
                                    ) : <span className="text-sm text-gray-400 italic">No vehicle registered</span>}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    {driver.driver_profile?.is_verified ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            <ShieldCheck size={14} className="mr-1" /> Verified
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                            Pending
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                    {new Date(driver.created_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                        {(!drivers || drivers.length === 0) && (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No driver partners found. Server endpoint might need implementation.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
