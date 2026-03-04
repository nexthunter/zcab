import React, { useEffect, useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const HomeScreen = ({ navigation }: any) => {
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const loadUser = async () => {
            const userStr = await SecureStore.getItemAsync('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                setUserName(user.name);
            }
        };
        loadUser();
    }, []);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.greeting}>Hello, {userName || 'Passenger'}!</Text>
                <Text style={styles.subtext}>Where would you like to go today?</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Fixed Route Transport</Text>
                <Text style={styles.cardDesc}>Select from our predefined fixed routes for a reliable and predictable journey with confirmed pricing.</Text>
                <Button title="Book a Ride" onPress={() => navigation.navigate('RouteSelection')} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20, justifyContent: 'center' },
    header: { marginBottom: 40, alignItems: 'center' },
    greeting: { fontSize: 28, fontWeight: 'bold', color: '#333' },
    subtext: { fontSize: 16, color: '#666', marginTop: 5 },
    card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 4, alignItems: 'center' },
    cardTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
    cardDesc: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 20, lineHeight: 20 }
});

export default HomeScreen;
