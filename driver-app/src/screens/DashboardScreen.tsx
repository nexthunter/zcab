import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';
import { connectSocket, disconnectSocket, emitLocationUpdate } from '../services/socket';
import * as SecureStore from 'expo-secure-store';

interface Booking {
    id: string;
    total_price: string;
    status: string;
    created_at: string;
    route: { name: string; origin: string; destination: string };
}

const DashboardScreen = ({ navigation }: any) => {
    const [assignedBookings, setAssignedBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [driverId, setDriverId] = useState<string | null>(null);
    const [isTracking, setIsTracking] = useState(false);

    useEffect(() => {
        setupTracking();
        return () => {
            disconnectSocket();
        };
    }, []);

    const setupTracking = async () => {
        const userStr = await SecureStore.getItemAsync('user');
        const token = await SecureStore.getItemAsync('token');

        if (userStr && token) {
            const user = JSON.parse(userStr);
            setDriverId(user.id);
            connectSocket(token);

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'Location permission is required to broadcast GPS.');
                return;
            }
            setIsTracking(true);
        }
    };

    useEffect(() => {
        let locationSubscription: any;

        const startWatching = async () => {
            if (isTracking && driverId) {
                locationSubscription = await Location.watchPositionAsync(
                    { accuracy: Location.Accuracy.High, distanceInterval: 50 },
                    (loc) => {
                        emitLocationUpdate(driverId, loc.coords.latitude, loc.coords.longitude);
                    }
                );
            }
        };
        startWatching();

        return () => {
            if (locationSubscription) locationSubscription.remove();
        };
    }, [isTracking, driverId]);

    useFocusEffect(
        React.useCallback(() => {
            fetchBookings();
        }, [])
    );

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/bookings');
            // Assume API returns bookings assigned to this driver
            // Will filter to only show actionable ones (CONFIRMED, IN_PROGRESS)
            const actionable = response.data.bookings.filter((b: Booking) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS');
            setAssignedBookings(actionable);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: Booking }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('BookingDetail', { bookingId: item.id })}
        >
            <View style={styles.header}>
                <Text style={styles.routeName}>{item.route.name}</Text>
                <Text style={styles.statusBadge}>{item.status}</Text>
            </View>
            <Text style={styles.details}>{item.route.origin} ➔ {item.route.destination}</Text>
            <Text style={styles.time}>Booked on: {new Date(item.created_at).toLocaleDateString()}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.topRow}>
                <Text style={styles.title}>Assigned Rides</Text>
                {isTracking && <Text style={styles.trackingPill}>📍 GPS Active</Text>}
            </View>
            {loading ? (
                <ActivityIndicator size="large" color="#27ae60" />
            ) : assignedBookings.length > 0 ? (
                <FlatList
                    data={assignedBookings}
                    renderItem={renderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={{ padding: 10 }}
                />
            ) : (
                <Text style={styles.emptyText}>No rides assigned to you right now. Take a break!</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f0f0', padding: 10 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15, paddingHorizontal: 5 },
    title: { fontSize: 22, fontWeight: 'bold', color: '#333' },
    trackingPill: { backgroundColor: '#d4edda', color: '#155724', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, fontSize: 12, fontWeight: 'bold', overflow: 'hidden' },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    routeName: { fontSize: 16, fontWeight: 'bold' },
    statusBadge: { backgroundColor: '#3498db', color: '#fff', fontSize: 12, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, fontWeight: 'bold', overflow: 'hidden' },
    details: { fontSize: 14, color: '#444', marginBottom: 8 },
    time: { fontSize: 12, color: '#888' },
    emptyText: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666' }
});

export default DashboardScreen;
