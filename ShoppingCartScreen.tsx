import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, Button, TextInput, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useCart } from './CartContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './App';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ShoppingCart'>;

const ShoppingCartScreen = (): React.JSX.Element => {
  const { cart, clearCart, getCartTotal } = useCart();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  const handleBooking = () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }
    if (cart.length === 0) {
      Alert.alert("Error", "Your cart is empty.");
      return;
    }
    setLoading(true);

    const bookingData = {
      userEmail: email.trim().toLowerCase(),
      // Save more detailed information
      classes: cart.map(item => ({
        instanceId: item.id,
        date: item.date,
        teacher: item.teacher,
        courseType: item.courseInfo?.type,
        price: item.courseInfo?.price,
      })),
      totalPrice: getCartTotal(),
      bookingDate: firestore.FieldValue.serverTimestamp(),
    };

    firestore()
      .collection('bookings')
      .add(bookingData)
      .then(() => {
        setLoading(false);
        Alert.alert("Success!", "You have successfully booked the class.");
        clearCart();
        navigation.navigate('MyBookings');
      })
      .catch(error => {
        setLoading(false);
        Alert.alert("Failed", "An error occurred. Please try again.");
        console.error("Error adding document: ", error);
      });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={cart}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyText}>Your cart is empty.</Text>}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            <View>
              <Text style={styles.itemType}>{item.courseInfo?.type}</Text>
              <Text style={styles.itemDate}>Date: {item.date}</Text>
            </View>
            <Text style={styles.itemPrice}>£{(item.courseInfo?.price || 0).toFixed(2)}</Text>
          </View>
        )}
        ListFooterComponent={
          cart.length > 0 ? (
            <>
              <Text style={styles.total}>Total: £{getCartTotal().toFixed(2)}</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email to book the class"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Button title={loading ? "Processing..." : "Book Now"} onPress={handleBooking} disabled={loading} />
            </>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  emptyText: { textAlign: 'center', fontSize: 18, marginTop: 50 },
  itemContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  itemType: { fontSize: 16, fontWeight: 'bold' },
  itemDate: { fontSize: 14, color: 'gray' },
  itemPrice: { fontSize: 16, fontWeight: 'bold' },
  total: { fontSize: 20, fontWeight: 'bold', textAlign: 'right', marginVertical: 20 },
  input: { height: 40, borderColor: 'gray', borderWidth: 1, marginBottom: 20, paddingHorizontal: 10, borderRadius: 5 },
});

export default ShoppingCartScreen;