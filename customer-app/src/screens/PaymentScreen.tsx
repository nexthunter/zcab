import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { StripeProvider, useStripe } from '@stripe/stripe-react-native';
import api from '../services/api';

const STRIPE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_STRIPE_KEY || 'pk_test_placeholder';

const PaymentScreenContent = ({ bookingId, amount, navigation }: any) => {
    const { initPaymentSheet, presentPaymentSheet } = useStripe();
    const [loading, setLoading] = useState(true);

    const initializePaymentSheet = useCallback(async () => {
        try {
            const { data } = await api.post('/payments/intent', { booking_id: bookingId });
            const { clientSecret } = data;

            const { error } = await initPaymentSheet({
                merchantDisplayName: 'ZCab',
                paymentIntentClientSecret: clientSecret,
                returnURL: 'zcab://stripe-redirect',
            });

            if (error) {
                Alert.alert('Error defining payment sheet', error.message);
            }
        } catch (err) {
            const error = err as { response?: { data?: { error?: string } }; message?: string };
            Alert.alert('Payment Setup Error', error.response?.data?.error || 'Failed to initialize payment');
        } finally {
            setLoading(false);
        }
    }, [bookingId, initPaymentSheet]);

    useEffect(() => {
        initializePaymentSheet();
    }, [initializePaymentSheet]);

    const processPayment = async () => {
        try {
            const { error } = await presentPaymentSheet();
            if (error) {
                Alert.alert(`Payment failed`, error.message);
            } else {
                Alert.alert('Success', 'Your payment is confirmed!');
                navigation.navigate('Confirmation');
            }
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <View style={styles.card}>
            <Text style={styles.title}>Checkout</Text>
            <Text style={styles.amount}>Total to Pay: £{amount}</Text>

            {loading ? (
                <ActivityIndicator size="large" color="#0000ff" />
            ) : (
                <Button title="Pay Securely with Stripe" onPress={processPayment} disabled={loading} color="#6772E5" />
            )}
        </View>
    );
};

const PaymentScreen = ({ route, navigation }: any) => {
    const { bookingId, amount } = route.params;

    return (
        <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
            <View style={styles.container}>
                <PaymentScreenContent bookingId={bookingId} amount={amount} navigation={navigation} />
            </View>
        </StripeProvider>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f0f0', justifyContent: 'center', padding: 20 },
    card: { backgroundColor: '#fff', padding: 30, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, elevation: 3, alignItems: 'center' },
    title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
    amount: { fontSize: 18, color: '#333', marginBottom: 30 }
});

export default PaymentScreen;
