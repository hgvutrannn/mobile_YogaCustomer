import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, Button, Alert, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';

interface BookedClass {
  instanceId: string;
  date: string;
  teacher: string;
  courseType: string;
  price: number;
}

interface Booking {
  id: string;
  userEmail: string;
  totalPrice: number;
  bookingDate: { toDate: () => Date };
  classes: BookedClass[];
}

const MyBookingsScreen = (): React.JSX.Element => {
  const [email, setEmail] = useState('');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false); 

  const fetchBookings = () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert("Error", "Please enter a valid email!");
      return;
    }
    setLoading(true);
    setSearched(true); 
    setBookings([]);

    firestore()
      .collection('bookings')
      .where('userEmail', '==', email.trim().toLowerCase())
      .orderBy('bookingDate', 'desc')
      .get()
      .then(querySnapshot => {
        const bookingsData: Booking[] = [];
        querySnapshot.forEach(doc => {
          bookingsData.push({ id: doc.id, ...doc.data() } as Booking);
        });
        setBookings(bookingsData);
        setLoading(false);
      })
      .catch(error => {
        setLoading(false);
        console.error("Error fetching bookings: ", error);
        Alert.alert("Error", "Can not load list of booked classes!");
      });
  };

  const renderBookingItem = ({ item }: { item: Booking }) => (
    <View style={styles.bookingItem}>
      <Text style={styles.bookingDate}>Booking Date: {item.bookingDate.toDate().toLocaleDateString('en-GB')}</Text>
      <Text style={styles.listHeader}>Booked Classes: </Text>
      {item.classes.map((cls, index) => (
        <View key={index} style={styles.classItem}>
          <Text>- Course {cls.courseType}</Text>
          <Text>  (Date: {cls.date}, Teacher: {cls.teacher})</Text>
        </View>
      ))}
      <Text style={styles.bookingTotal}>Total: £{item.totalPrice.toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter your email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <Button title={loading ? "Finding..." : "Find booked class."} onPress={fetchBookings} disabled={loading} />

      {loading && <ActivityIndicator size="large" style={{ marginTop: 20 }}/>}
      
      {!loading && searched && (
        <FlatList
          data={bookings}
          keyExtractor={item => item.id}
          renderItem={renderBookingItem}
          ListEmptyComponent={<Text style={styles.emptyText}>There is no booked class for this email.</Text>}
          style={{ marginTop: 20 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { height: 40, borderColor: 'gray', borderWidth: 1, marginBottom: 10, paddingHorizontal: 10, borderRadius: 5 },
  listHeader: { fontSize: 16, fontWeight: 'bold', marginTop: 10, marginBottom: 5 },
  bookingItem: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 8, marginBottom: 10 },
  classItem: { marginLeft: 10, marginBottom: 5 },
  bookingDate: { fontWeight: 'bold', marginBottom: 5, color: '#333' },
  bookingTotal: { fontWeight: 'bold', marginTop: 10, textAlign: 'right', color: 'green' },
  emptyText: { textAlign: 'center', marginTop: 40, color: 'gray', fontSize: 16 }
});

export default MyBookingsScreen;