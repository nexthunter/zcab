"use client";

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Plus, Edit2, Trash2 } from 'lucide-react';

interface Route {
    id: string;
    name: string;
    origin: string;
    destination: string;
    distance_km: number;
    price: string;
    vehicle_type: string;
    is_active: boolean;
}

export default function RoutesPage() {
    const queryClient = useQueryClient();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRoute, setEditingRoute] = useState<Route | null>(null);

    const [formData, setFormData] = useState({
        name: '', origin: '', destination: '', distance_km: '', price: '', vehicle_type: 'Sedan', is_active: true
    });

    const { data: routes, isLoading } = useQuery({
        queryKey: ['routes'],
        queryFn: async () => {
            const res = await api.get('/routes');
            return res.data.routes;
        }
    });

    const saveMutation = useMutation({
        mutationFn: async (data: Partial<Route>) => {
            if (editingRoute) {
                return api.patch(`/routes/${editingRoute.id}`, data);
            }
            return api.post('/routes', data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['routes'] });
            closeModal();
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => api.delete(`/routes/${id}`),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['routes'] })
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        saveMutation.mutate({
            ...formData,
            distance_km: parseFloat(formData.distance_km),
        });
    };

    const openEdit = (route: Route) => {
        setEditingRoute(route);
        setFormData({
            ...route,
            distance_km: (route as Route & { distance_km?: number }).distance_km?.toString() || '',
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingRoute(null);
        setFormData({ name: '', origin: '', destination: '', distance_km: '', price: '', vehicle_type: 'Sedan', is_active: true });
    };

    if (isLoading) return <div className="p-4">Loading routes...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Manage Routes</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center gap-2"
                >
                    <Plus size={18} /> Add Route
                </button>
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Path</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vehicle Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {routes?.map((route: Route) => (
                            <tr key={route.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{route.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{route.origin} → {route.destination}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">£{route.price}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{route.vehicle_type}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${route.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {route.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => openEdit(route)} className="text-indigo-600 hover:text-indigo-900 mr-4"><Edit2 size={16} /></button>
                                    <button onClick={() => deleteMutation.mutate(route.id)} className="text-red-600 hover:text-red-900"><Trash2 size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-xl">
                        <h2 className="text-xl font-bold mb-4">{editingRoute ? 'Edit Route' : 'Add New Route'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" placeholder="Route Name" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full p-2 border rounded" />
                            <div className="grid grid-cols-2 gap-4">
                                <input type="text" placeholder="Origin" required value={formData.origin} onChange={e => setFormData({ ...formData, origin: e.target.value })} className="w-full p-2 border rounded" />
                                <input type="text" placeholder="Destination" required value={formData.destination} onChange={e => setFormData({ ...formData, destination: e.target.value })} className="w-full p-2 border rounded" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <input type="number" step="0.1" placeholder="Distance (km)" required value={formData.distance_km} onChange={e => setFormData({ ...formData, distance_km: e.target.value })} className="w-full p-2 border rounded" />
                                <input type="number" step="0.01" placeholder="Price (£)" required value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full p-2 border rounded" />
                            </div>
                            <select value={formData.vehicle_type} onChange={e => setFormData({ ...formData, vehicle_type: e.target.value })} className="w-full p-2 border rounded bg-white">
                                <option value="Sedan">Sedan</option>
                                <option value="SUV">SUV</option>
                                <option value="Van">Van</option>
                                <option value="Limo">Limo</option>
                            </select>
                            <label className="flex items-center gap-2">
                                <input type="checkbox" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                                <span className="text-sm">Active Route</span>
                            </label>

                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded">Cancel</button>
                                <button type="submit" disabled={saveMutation.isPending} className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded shadow-sm disabled:opacity-50">
                                    {saveMutation.isPending ? 'Saving...' : 'Save Route'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
