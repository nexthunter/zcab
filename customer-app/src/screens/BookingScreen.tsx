import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';

const BookingScreen = ({ route, navigation }: any) => {
    const { routeId, routeDetails } = route.params;
    const [loading, setLoading] = useState(false);

    const handleBooking = async () => {
        setLoading(true);
        try {
            const response = await api.post('/bookings', { route_id: routeId, pickup_time: new Date().toISOString() });
            const { booking } = response.data;

            navigation.navigate('Payment', { bookingId: booking.id, amount: booking.total_price });
        } catch (error: any) {
            Alert.alert('Booking Error', error.response?.data?.error || 'Failed to create booking');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <Text style={styles.title}>Trip Details</Text>
                <Text style={styles.detailText}><Text style={styles.label}>From:</Text> {routeDetails.origin}</Text>
                <Text style={styles.detailText}><Text style={styles.label}>To:</Text> {routeDetails.destination}</Text>
                <Text style={styles.detailText}><Text style={styles.label}>Vehicle:</Text> {routeDetails.vehicle_type}</Text>
                <Text style={styles.detailText}><Text style={styles.label}>Distance:</Text> {routeDetails.distance_km} km</Text>
                <Text style={styles.priceText}>Total: £{routeDetails.price}</Text>

                {loading ? (
                    <ActivityIndicator size="large" color="#0000ff" style={{ marginTop: 20 }} />
                ) : (
                    <View style={styles.buttonContainer}>
                        <Button title="Confirm & Proceed to Payment" onPress={handleBooking} />
                    </View>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20, justifyContent: 'center' },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
    title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
    detailText: { fontSize: 16, marginBottom: 10, color: '#444' },
    label: { fontWeight: 'bold', color: '#000' },
    priceText: { fontSize: 20, fontWeight: 'bold', color: '#27ae60', marginTop: 15, textAlign: 'center' },
    buttonContainer: { marginTop: 25 }
});

export default BookingScreen;
