import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Platform } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, decreaseQty, clearCart } from '../../store/slices/cartSlice';
import api from '../../api/axiosConfig';

const CartScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { cartItems, hotelId } = useSelector((state) => state.cart);
  const [orderType, setOrderType] = useState('eat_in'); // or 'parcel'

  const itemsPrice = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);
  const taxPrice = itemsPrice * 0.05; // 5% GST
  const totalPrice = itemsPrice + taxPrice;

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;

    try {
      const orderData = {
        hotel: hotelId,
        orderItems: cartItems.map(item => ({
          name: item.name,
          qty: item.qty,
          price: item.price,
          dish: item.dish
        })),
        orderType,
        pickupTime: new Date(Date.now() + 30 * 60000), // Default 30 mins from now
        paymentMethod: 'Online',
        itemsPrice,
        taxPrice,
        totalPrice
      };

      // Create Order
      const { data } = await api.post('/orders', orderData);
      if (Platform.OS === 'web') {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => {
          const options = {
            key: data.razorpayKeyId || 'rzp_test_mock_key',
            amount: data.amount,
            currency: data.currency,
            name: 'HappyCook',
            description: 'Food Order',
            order_id: data.razorpayOrderId,
            handler: async function (response) {
              try {
                await api.post(`/orders/${data.order._id}/pay`, {
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature
                });
                Alert.alert('Success', 'Payment Successful & Order Placed!');
                dispatch(clearCart());
                navigation.replace('Receipt', { orderId: data.order._id });
              } catch (err) {
                Alert.alert('Error', 'Payment verification failed');
              }
            },
            prefill: {
              name: "Customer",
              email: "customer@example.com",
              contact: "9999999999"
            },
            theme: { color: "#ff6600" }
          };
          const rzp = new window.Razorpay(options);
          rzp.on('payment.failed', function (response){
            Alert.alert('Payment Failed', response.error.description);
          });
          rzp.open();
        };
        document.body.appendChild(script);
      } else {
        // Mobile platform fallback (needs react-native-razorpay)
        Alert.alert('Success', 'Order Placed Successfully!');
        dispatch(clearCart());
        navigation.replace('Receipt', { orderId: data.order._id });
      }

    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to place order');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.cartItem}>
      <View style={{flex: 1}}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
      </View>
      <View style={styles.qtyContainer}>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => dispatch(decreaseQty(item.dish))}>
          <Text style={styles.qtyText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyValue}>{item.qty}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => dispatch(addToCart(item))}>
          <Text style={styles.qtyText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (cartItems.length === 0) {
    return <View style={styles.center}><Text>Your cart is empty.</Text></View>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cartItems}
        keyExtractor={item => item.dish}
        renderItem={renderItem}
      />
      
      <View style={styles.toggleContainer}>
        <TouchableOpacity 
          style={[styles.toggleBtn, orderType === 'eat_in' && styles.toggleActive]}
          onPress={() => setOrderType('eat_in')}
        >
          <Text style={orderType === 'eat_in' ? styles.toggleTextActive : styles.toggleText}>Dine-in</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.toggleBtn, orderType === 'parcel' && styles.toggleActive]}
          onPress={() => setOrderType('parcel')}
        >
          <Text style={orderType === 'parcel' ? styles.toggleTextActive : styles.toggleText}>Takeaway</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summary}>
        <Text>Items: ₹{itemsPrice.toFixed(2)}</Text>
        <Text>Taxes (5%): ₹{taxPrice.toFixed(2)}</Text>
        <Text style={styles.totalText}>Total: ₹{totalPrice.toFixed(2)}</Text>
        
        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
          <Text style={styles.checkoutText}>Pay & Order (₹{totalPrice.toFixed(2)})</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 10 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  cartItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, alignItems: 'center' },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemPrice: { color: '#ff6600', marginTop: 5 },
  qtyContainer: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { backgroundColor: '#eee', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 5 },
  qtyText: { fontSize: 18, fontWeight: 'bold' },
  qtyValue: { marginHorizontal: 15, fontSize: 16 },
  toggleContainer: { flexDirection: 'row', marginVertical: 10, backgroundColor: '#fff', borderRadius: 8, padding: 5 },
  toggleBtn: { flex: 1, padding: 10, alignItems: 'center', borderRadius: 5 },
  toggleActive: { backgroundColor: '#ff6600' },
  toggleText: { color: '#333' },
  toggleTextActive: { color: '#fff', fontWeight: 'bold' },
  summary: { backgroundColor: '#fff', padding: 20, borderRadius: 10, elevation: 2, marginTop: 10 },
  totalText: { fontSize: 18, fontWeight: 'bold', marginVertical: 10 },
  checkoutBtn: { backgroundColor: '#28a745', padding: 15, borderRadius: 8, alignItems: 'center' },
  checkoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default CartScreen;
