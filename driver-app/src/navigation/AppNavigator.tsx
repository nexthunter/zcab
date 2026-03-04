import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import BookingDetailScreen from '../screens/BookingDetailScreen';

const Stack = createNativeStackNavigator();

const MainStack = () => {
    return (
        <Stack.Navigator>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Driver Dashboard' }} />
            <Stack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ title: 'Trip Details' }} />
        </Stack.Navigator>
    );
};

const AppNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            {/* Auth Flow */}
            <Stack.Screen name="Login" component={LoginScreen} />

            {/* Main App Flow */}
            <Stack.Screen name="MainApp" component={MainStack} />
        </Stack.Navigator>
    );
};

export default AppNavigator;
