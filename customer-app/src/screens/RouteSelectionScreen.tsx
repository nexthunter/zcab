import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../services/api';

interface Route {
    id: string;
    name: string;
    origin: string;
    destination: string;
    price: string;
    vehicle_type: string;
}

const RouteSelectionScreen = ({ navigation }: any) => {
    const [routes, setRoutes] = useState<Route[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRoutes();
    }, []);

    const fetchRoutes = async () => {
        try {
            const response = await api.get('/routes');
            setRoutes(response.data.routes);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const renderItem = ({ item }: { item: Route }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('Booking', { routeId: item.id, routeDetails: item })}
        >
            <Text style={styles.routeName}>{item.name}</Text>
            <Text style={styles.routeDetails}>{item.origin} ➔ {item.destination}</Text>
            <View style={styles.row}>
                <Text style={styles.price}>£{item.price}</Text>
                <Text style={styles.vehicle}>{item.vehicle_type}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : routes.length > 0 ? (
                <FlatList
                    data={routes}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 15 }}
                />
            ) : (
                <Text style={{ textAlign: 'center', marginTop: 20 }}>No active routes found.</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f0f0' },
    card: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
    routeName: { fontSize: 18, fontWeight: 'bold', marginBottom: 5 },
    routeDetails: { fontSize: 14, color: '#555', marginBottom: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    price: { fontSize: 16, fontWeight: 'bold', color: '#27ae60' },
    vehicle: { fontSize: 14, backgroundColor: '#eee', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 5, overflow: 'hidden' }
});

export default RouteSelectionScreen;
