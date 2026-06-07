import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import api from '../../api/axiosConfig';

const ReceiptScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const { data } = await api.get(`/orders/${orderId}`);
        setOrder(data);
      } catch (error) {
        Alert.alert('Error', 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#ff6600" />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text>Order not found</Text>
        <TouchableOpacity style={styles.homeBtn} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.homeBtnText}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.itemRow}>
      <Text style={styles.itemName}>{item.qty}x {item.name}</Text>
      <Text style={styles.itemPrice}>₹{(item.qty * item.price).toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.successHeader}>
        <View style={styles.checkCircle}>
          <Text style={styles.checkMark}>✓</Text>
        </View>
        <Text style={styles.successText}>Payment Successful</Text>
        <Text style={styles.hugeAmount}>₹{order.totalPrice.toFixed(2)}</Text>
        <Text style={styles.paidTo}>Paid to <Text style={{fontWeight: 'bold'}}>{order.hotel?.name}</Text></Text>
      </View>

      <View style={styles.receiptCard}>
        <View style={styles.transactionRow}>
          <Text style={styles.label}>Transaction ID</Text>
          <Text style={styles.value}>{order.paymentResult?.id || 'N/A'}</Text>
        </View>
        <View style={styles.transactionRow}>
          <Text style={styles.label}>Order ID</Text>
          <Text style={styles.value}>{order._id}</Text>
        </View>
        
        <View style={styles.divider} />
        
        <Text style={styles.sectionTitle}>Order Items</Text>
        <FlatList
          data={order.orderItems}
          keyExtractor={(item) => item._id || item.dish}
          renderItem={renderItem}
          scrollEnabled={false}
        />
      </View>

      <TouchableOpacity style={styles.homeBtn} onPress={() => navigation.navigate('Home')}>
        <Text style={styles.homeBtnText}>Done</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5', padding: 20, justifyContent: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  successHeader: { alignItems: 'center', marginBottom: 30 },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#00a651',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 5,
    shadowColor: '#00a651',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  checkMark: { fontSize: 50, color: '#fff', fontWeight: 'bold' },
  successText: { fontSize: 20, color: '#00a651', fontWeight: 'bold', marginBottom: 10 },
  hugeAmount: { fontSize: 48, fontWeight: 'bold', color: '#1a1a1a', marginBottom: 5 },
  paidTo: { fontSize: 16, color: '#555' },
  receiptCard: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 30,
  },
  transactionRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  label: { fontSize: 14, color: '#777' },
  value: { fontSize: 14, color: '#333', fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  itemName: { fontSize: 14, color: '#444' },
  itemPrice: { fontSize: 14, fontWeight: 'bold', color: '#333' },
  homeBtn: { backgroundColor: '#00a651', padding: 18, borderRadius: 30, alignItems: 'center', marginHorizontal: 20 },
  homeBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default ReceiptScreen;
