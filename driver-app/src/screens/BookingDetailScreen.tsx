import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';

const BookingDetailScreen = ({ route, navigation }: any) => {
    const { bookingId } = route.params;
    const [booking, setBooking] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchBookingDetails = useCallback(async () => {
        try {
            const response = await api.get(`/bookings/${bookingId}`);
            setBooking(response.data.booking);
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to load booking details');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    }, [bookingId, navigation]);

    useEffect(() => {
        fetchBookingDetails();
    }, [fetchBookingDetails]);

    const updateStatus = async (status: string) => {
        // Requires a new backend endpoint `PATCH /bookings/:id/status` if it doesn't exist.
        // Assuming we have it for drivers to update trip status.
        setLoading(true);
        try {
            await api.patch(`/bookings/${bookingId}`, { status });
            Alert.alert('Status Updated', `Trip marked as ${status}`);
            if (status === 'COMPLETED') {
                navigation.goBack();
            } else {
                fetchBookingDetails();
            }
        } catch (error: any) {
            Alert.alert('Failed', error.response?.data?.error || 'Could not update status');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#27ae60" /></View>;
    if (!booking) return null;

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.routeHeader}>{booking.route.origin} ➔ {booking.route.destination}</Text>
                <Text style={styles.detail}>Passenger: {booking.customer_id.substring(0, 8)}...</Text>
                <Text style={styles.detail}>Price: £{booking.total_price}</Text>
                <Text style={styles.status}>Current Status: {booking.status}</Text>

                <View style={styles.actions}>
                    {booking.status === 'CONFIRMED' && (
                        <Button title="Start Trip" onPress={() => updateStatus('IN_PROGRESS')} color="#f39c12" />
                    )}
                    {booking.status === 'IN_PROGRESS' && (
                        <Button title="Complete Trip" onPress={() => updateStatus('COMPLETED')} color="#2ecc71" />
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    container: { flex: 1, backgroundColor: '#f0f0f0', padding: 15 },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
    routeHeader: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, color: '#333' },
    detail: { fontSize: 16, marginBottom: 10, color: '#555' },
    status: { fontSize: 16, fontWeight: 'bold', color: '#27ae60', marginTop: 10, marginBottom: 20 },
    actions: { marginTop: 10 }
});

export default BookingDetailScreen;
