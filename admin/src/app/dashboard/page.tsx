"use client";

import { useQuery } from '@tanstack/react-query';
import { FileText, DollarSign, Users, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardOverview() {
    const { data, isLoading } = useQuery({
        queryKey: ['analytics'],
        queryFn: async () => {
            // Mocked analytics data returning early since we don't have analytics API yet
            return {
                totalBookings: 154,
                revenue: 4520.50,
                activeDrivers: 12,
                cancellationRate: "4.5%",
                chartData: [
                    { name: 'Mon', revenue: 400 },
                    { name: 'Tue', revenue: 300 },
                    { name: 'Wed', revenue: 550 },
                    { name: 'Thu', revenue: 450 },
                    { name: 'Fri', revenue: 700 },
                    { name: 'Sat', revenue: 1100 },
                    { name: 'Sun', revenue: 1020 },
                ]
            };
        }
    });

    if (isLoading || !data) {
        return <div className="animate-pulse">Loading dashboard metrics...</div>;
    }

    const statCards = [
        { title: 'Total Bookings', value: data.totalBookings, icon: FileText, color: 'text-blue-500', bg: 'bg-blue-100' },
        { title: 'Total Revenue', value: `£${data.revenue.toFixed(2)}`, icon: DollarSign, color: 'text-green-500', bg: 'bg-green-100' },
        { title: 'Active Drivers', value: data.activeDrivers, icon: Users, color: 'text-purple-500', bg: 'bg-purple-100' },
        { title: 'Cancellation Rate', value: data.cancellationRate, icon: XCircle, color: 'text-red-500', bg: 'bg-red-100' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <div key={i} className="bg-white rounded-lg shadow p-6 flex items-center">
                        <div className={`p-3 rounded-full ${stat.bg} mr-4`}>
                            <stat.icon className={`h-6 w-6 ${stat.color}`} />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-6">Revenue Overview (Last 7 Days)</h3>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} tickFormatter={(val) => `£${val}`} />
                            <Tooltip formatter={(val: number | undefined) => [`£${val || 0}`, 'Revenue']} cursor={{ fill: '#f3f4f6' }} />
                            <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
