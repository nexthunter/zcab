"use client";

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { User, Phone, Mail } from 'lucide-react';

interface Customer {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    created_at: string;
}

export default function CustomersPage() {
    const { data: customers, isLoading } = useQuery({
        queryKey: ['admin-customers'],
        queryFn: async () => {
            try {
                const res = await api.get('/users?role=CUSTOMER');
                return res.data.users;
            } catch {
                return [];
            }
        }
    });

    if (isLoading) return <div className="p-4">Loading customers...</div>;

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Passenger Directory</h1>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Joined Platform</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {customers?.map((customer: Customer) => (
                            <tr key={customer.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User size={20} className="text-blue-600" />
                                        </div>
                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                                            <div className="text-xs text-gray-500">ID: {customer.id.substring(0, 8)}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="flex items-center text-sm text-gray-900"><Mail size={14} className="mr-2 text-gray-400" />{customer.email}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className="flex items-center text-sm text-gray-900"><Phone size={14} className="mr-2 text-gray-400" /> {customer.phone || 'N/A'}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                    {new Date(customer.created_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                        {(!customers || customers.length === 0) && (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No customers found. Server endpoint might need implementation.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
