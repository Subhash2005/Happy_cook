import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getMyHotel } from '../../store/slices/hotelSlice';
import { logout } from '../../store/slices/authSlice';

const OwnerDashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { myHotel, isLoading } = useSelector((state) => state.hotel);

  useEffect(() => {
    dispatch(getMyHotel());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
  };

  if (isLoading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#ff6600" /></View>;
  }

  if (!myHotel) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Welcome Owner!</Text>
        <Text style={styles.subtitle}>You haven't registered your hotel yet.</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('HotelRegistration')}>
          <Text style={styles.buttonText}>Register Hotel Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.logoutBtn]} onPress={handleLogout}>
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{myHotel.name} Dashboard</Text>
      
      <View style={styles.statsCard}>
        <Text style={styles.statLabel}>Status</Text>
        <Text style={styles.statValue}>{myHotel.isOpen ? '🟢 Open' : '🔴 Closed'}</Text>
      </View>

      <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('MenuManagement')}>
        <Text style={styles.actionBtnText}>Manage Menu</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Orders')}>
        <Text style={styles.actionBtnText}>View Orders</Text>
      </TouchableOpacity>
      
      <TouchableOpacity style={[styles.button, styles.logoutBtn]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 30, textAlign: 'center' },
  button: { backgroundColor: '#ff6600', padding: 15, borderRadius: 8, width: '100%', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  logoutBtn: { backgroundColor: '#333', marginTop: 20 },
  statsCard: { backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 20, elevation: 2, alignItems: 'center' },
  statLabel: { fontSize: 14, color: '#888' },
  statValue: { fontSize: 20, fontWeight: 'bold', marginTop: 5 },
  actionBtn: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 15, elevation: 1, borderWidth: 1, borderColor: '#eee' },
  actionBtnText: { fontSize: 16, color: '#333', textAlign: 'center', fontWeight: '500' }
});

export default OwnerDashboardScreen;
