import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import api from '../../api/axiosConfig';
import { useSelector } from 'react-redux';

const OrdersScreen = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { myHotel } = useSelector((state) => state.hotel);

  const fetchOrders = async () => {
    if (!myHotel) return;
    setIsLoading(true);
    try {
      const { data } = await api.get('/orders/hotel');
      setOrders(data);
    } catch (error) {
      console.log(error);
    }
    setIsLoading(false);
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      fetchOrders();
    } catch(error) {
      Alert.alert('Error', 'Could not update status');
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [myHotel]);

  const renderOrder = ({ item }) => (
    <View style={styles.orderCard}>
      <Text style={styles.orderId}>Order #{item._id.substring(item._id.length - 6)}</Text>
      <Text>By: {item.user?.name}</Text>
      <Text>Type: {item.orderType} | Status: <Text style={{fontWeight: 'bold', color: '#ff6600'}}>{item.status}</Text></Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.btn} onPress={() => handleStatusUpdate(item._id, 'preparing')}><Text style={styles.btnText}>Prep</Text></TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={() => handleStatusUpdate(item._id, 'ready')}><Text style={styles.btnText}>Ready</Text></TouchableOpacity>
        <TouchableOpacity style={styles.btn} onPress={() => handleStatusUpdate(item._id, 'completed')}><Text style={styles.btnText}>Done</Text></TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage Orders</Text>
      <FlatList data={orders} keyExtractor={i => i._id} renderItem={renderOrder} refreshing={isLoading} onRefresh={fetchOrders} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  orderCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 1, marginBottom: 10 },
  orderId: { fontSize: 16, fontWeight: 'bold' },
  actions: { flexDirection: 'row', marginTop: 10, justifyContent: 'space-between' },
  btn: { backgroundColor: '#eee', padding: 10, borderRadius: 5, flex: 1, marginHorizontal: 2, alignItems: 'center' },
  btnText: { fontWeight: 'bold' }
});

export default OrdersScreen;
