"use client";

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import Cookies from 'js-cookie';
import { MapPin, Navigation } from 'lucide-react';

interface DriverLocation {
    driverId: string;
    latitude: number;
    longitude: number;
    timestamp: string;
}

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://127.0.0.1:8000';

export default function LiveMapPage() {
    const [driverLocations, setDriverLocations] = useState<Record<string, DriverLocation>>({});
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const token = Cookies.get('token');

        if (!token) return;

        const socket = io(SOCKET_URL, {
            auth: { token }
        });

        socket.on('connect', () => {
            setIsConnected(true);
            console.log('Connected to GPS tracking server');
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        socket.on('driver_location', (data: DriverLocation) => {
            setDriverLocations(prev => ({
                ...prev,
                [data.driverId]: data
            }));
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Live Driver Map</h1>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-600">WebSocket Status:</span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {isConnected ? 'LIVE' : 'DISCONNECTED'}
                    </span>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow min-h-[500px] border border-gray-200 flex flex-col items-center justify-center relative overflow-hidden bg-slate-50">

                {/* Mock Map Background Layer */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#444 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

                {Object.values(driverLocations).length === 0 ? (
                    <div className="text-center z-10">
                        <MapPin size={48} className="mx-auto text-gray-400 mb-4 animate-bounce" />
                        <h3 className="text-lg font-medium text-gray-900 mb-1">Waiting for Driver Signals</h3>
                        <p className="text-sm text-gray-500 max-w-sm">
                            No active drivers are currently broadcasting their GPS coordinates.
                        </p>
                    </div>
                ) : (
                    <div className="w-full h-full relative z-10 p-4">
                        <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
                            <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2"><Navigation size={18} /> Active Fleet Tracking</h3>
                            <p className="text-sm text-blue-700">Currently tracking <strong>{Object.values(driverLocations).length}</strong> driver(s) via real-time WebSocket feeds.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {Object.values(driverLocations).map((loc) => (
                                <div key={loc.driverId} className="bg-white p-4 rounded shadow border border-gray-100 flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-sm font-bold text-gray-800"><MapPin size={16} className="text-green-500" /> Driver {loc.driverId.substring(0, 6)}</div>
                                    <div className="bg-gray-50 rounded p-2 text-xs font-mono text-gray-600">
                                        LAT: {loc.latitude.toFixed(6)}<br />
                                        LNG: {loc.longitude.toFixed(6)}
                                    </div>
                                    <div className="text-[10px] text-gray-400 text-right mt-2">
                                        Updated: {new Date(loc.timestamp).toLocaleTimeString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
