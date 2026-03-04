import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

const ConfirmationScreen = ({ navigation }: any) => {
    return (
        <View style={styles.container}>
            <View style={styles.card}>
                <View style={styles.iconCircle}>
                    <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.title}>Payment Successful!</Text>
                <Text style={styles.message}>Your ZCab ride has been successfully booked. You can view your trip details in the History tab.</Text>

                <View style={styles.buttonContainer}>
                    <Button title="View My Bookings" onPress={() => navigation.navigate('HistoryTab')} />
                </View>
                <View style={{ marginTop: 15 }}>
                    <Button title="Back to Home" onPress={() => navigation.navigate('Home')} color="#888" />
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9f9f9', padding: 20, justifyContent: 'center' },
    card: { backgroundColor: '#fff', padding: 30, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3, alignItems: 'center' },
    iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#d4edda', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    checkIcon: { fontSize: 40, color: '#28a745', fontWeight: 'bold' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 15, color: '#333' },
    message: { fontSize: 16, textAlign: 'center', color: '#666', marginBottom: 30, lineHeight: 22 },
    buttonContainer: { width: '100%' }
});

export default ConfirmationScreen;
