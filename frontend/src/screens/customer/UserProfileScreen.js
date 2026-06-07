import React, { useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getMyOrders } from '../../store/slices/userSlice';
import { logout } from '../../store/slices/authSlice';
import QRCode from 'react-qr-code';

const UserProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { orders, isLoading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(getMyOrders());
  }, [dispatch]);

  const renderOrder = ({ item }) => {
    const transactionString = `Order ID: ${item._id}
Hotel: ${item.hotel?.name || 'N/A'}
Amount: Rs. ${item.totalPrice.toFixed(2)}
Status: ${item.isPaid ? 'PAID' : 'PENDING'}
Payment ID: ${item.paymentResult?.id || 'N/A'}`;

    return (
      <View style={styles.orderCard}>
        <View style={styles.orderInfo}>
          <Text style={styles.hotelName}>{item.hotel?.name}</Text>
          <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          <View style={styles.details}>
            <Text>Items: {item.orderItems.length}</Text>
            <Text>Total: ₹{item.totalPrice.toFixed(2)}</Text>
          </View>
          <Text style={styles.status}>Status: {item.status}</Text>
        </View>
        
        <View style={styles.qrContainer}>
          <QRCode value={transactionString} size={80} />
          <Text style={styles.qrLabel}>Scan for Receipt</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{userInfo?.name}</Text>
        <Text style={styles.email}>{userInfo?.email}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={() => dispatch(logout())}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>Order History</Text>
      {isLoading ? (
        <ActivityIndicator size="large" color="#ff6600" style={{marginTop: 20}} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item._id}
          renderItem={renderOrder}
          ListEmptyComponent={<Text style={styles.emptyText}>No orders yet.</Text>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  header: { backgroundColor: '#fff', padding: 20, borderRadius: 10, elevation: 2, marginBottom: 20, alignItems: 'center' },
  name: { fontSize: 22, fontWeight: 'bold' },
  email: { color: '#666', marginVertical: 5 },
  logoutBtn: { marginTop: 10, backgroundColor: '#ffe5cc', paddingVertical: 5, paddingHorizontal: 15, borderRadius: 5, borderWidth: 1, borderColor: '#ff6600' },
  logoutText: { color: '#ff6600', fontWeight: 'bold' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  orderCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderInfo: { flex: 1, paddingRight: 10 },
  hotelName: { fontSize: 16, fontWeight: 'bold' },
  date: { color: '#999', fontSize: 12, marginBottom: 5 },
  details: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 5 },
  status: { fontWeight: 'bold', color: '#ff6600', marginTop: 5 },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 20 },
  qrContainer: { alignItems: 'center', justifyContent: 'center' },
  qrLabel: { fontSize: 10, color: '#888', marginTop: 5 }
});

export default UserProfileScreen;
