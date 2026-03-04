import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

interface Booking {
    id: string;
    total_price: string;
    status: string;
    payment_status: string;
    created_at: string;
    route: { name: string; origin: string; destination: string };
}

const HistoryScreen = () => {
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        React.useCallback(() => {
            fetchHistory();
        }, [])
    );

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const response = await api.get('/bookings');
            setBookings(response.data.bookings);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return '#f39c12';
            case 'CONFIRMED': return '#3498db';
            case 'COMPLETED': return '#2ecc71';
            case 'CANCELLED': return '#e74c3c';
            default: return '#7f8c8d';
        }
    };

    const renderItem = ({ item }: { item: Booking }) => (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.routeName}>{item.route.name}</Text>
                <Text style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>
            <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()} {new Date(item.created_at).toLocaleTimeString()}</Text>
            <Text style={styles.routeDetails}>{item.route.origin} ➔ {item.route.destination}</Text>

            <View style={styles.footerRow}>
                <Text style={styles.price}>£{item.total_price}</Text>
                <Text style={styles.paymentStatus}>Payment: {item.payment_status}</Text>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.pageTitle}>My Bookings</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : bookings.length > 0 ? (
                <FlatList
                    data={bookings}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            ) : (
                <Text style={styles.emptyText}>You maintain no booking history.</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f0f0', padding: 15 },
    pageTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, marginTop: 40, color: '#333' },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
    routeName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
    statusBadge: { color: '#fff', fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, overflow: 'hidden', fontWeight: 'bold' },
    date: { fontSize: 13, color: '#888', marginBottom: 15 },
    routeDetails: { fontSize: 14, color: '#555', marginBottom: 15 },
    footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10 },
    price: { fontSize: 16, fontWeight: 'bold', color: '#27ae60' },
    paymentStatus: { fontSize: 13, color: '#666', fontStyle: 'italic' },
    emptyText: { textAlign: 'center', marginTop: 40, fontSize: 16, color: '#666' }
});

export default HistoryScreen;
