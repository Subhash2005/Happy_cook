import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';

import OwnerDashboardScreen from '../screens/owner/OwnerDashboardScreen';
import HotelRegistrationScreen from '../screens/owner/HotelRegistrationScreen';
import MenuManagementScreen from '../screens/owner/MenuManagementScreen';
import OrdersScreen from '../screens/owner/OrdersScreen';

import CustomerHomeScreen from '../screens/customer/CustomerHomeScreen';
import SearchScreen from '../screens/customer/SearchScreen';
import HotelMenuScreen from '../screens/customer/HotelMenuScreen';
import CartScreen from '../screens/customer/CartScreen';
import UserProfileScreen from '../screens/customer/UserProfileScreen';
import ReceiptScreen from '../screens/customer/ReceiptScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {userInfo ? (
          userInfo.role === 'hotel_owner' ? (
            // Hotel Owner Flow
            <>
              <Stack.Screen name="OwnerDashboard" component={OwnerDashboardScreen} options={{ title: 'Dashboard' }} />
              <Stack.Screen name="HotelRegistration" component={HotelRegistrationScreen} options={{ title: 'Register Hotel' }} />
              <Stack.Screen name="MenuManagement" component={MenuManagementScreen} options={{ title: 'Menu Management' }} />
              <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Orders' }} />
            </>
          ) : (
            // Customer Flow
            <>
              <Stack.Screen name="Home" component={CustomerHomeScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
              <Stack.Screen name="HotelMenu" component={HotelMenuScreen} options={{ title: 'Menu' }} />
              <Stack.Screen name="Cart" component={CartScreen} options={{ title: 'Your Cart' }} />
              <Stack.Screen name="Receipt" component={ReceiptScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Profile" component={UserProfileScreen} options={{ title: 'My Profile' }} />
            </>
          )
        ) : (
          // User is not signed in
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
