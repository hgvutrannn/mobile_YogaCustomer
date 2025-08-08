
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, ScrollView, ActivityIndicator, Alert } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useRoute, RouteProp } from '@react-navigation/native';
import { YogaClass, useCart } from './CartContext'; // Import từ CartContext

// Định nghĩa kiểu cho các tham số được truyền qua navigation
type RootStackParamList = {
  ClassDetails: { classId: string };
};
type ClassDetailsRouteProp = RouteProp<RootStackParamList, 'ClassDetails'>;

const ClassDetailsScreen = (): React.JSX.Element => {
  const route = useRoute<ClassDetailsRouteProp>();
  const { classId } = route.params; // Lấy classId được truyền từ màn hình danh sách
  const { addToCart } = useCart(); // Lấy hàm addToCart từ giỏ hàng

  const [loading, setLoading] = useState<boolean>(true);
  const [classDetails, setClassDetails] = useState<YogaClass | null>(null);

  useEffect(() => {
    const subscriber = firestore()
      .collection('yoga_courses')
      .doc(classId)
      .onSnapshot(documentSnapshot => {
        if (documentSnapshot.exists) {
          const data = documentSnapshot.data() as Omit<YogaClass, 'id'>;
          setClassDetails({ id: documentSnapshot.id, ...data });
        } else {
          console.log('No such document!');
        }
        setLoading(false);
      });

    return () => subscriber();
  }, [classId]);

  const handleAddToCart = () => {
    if (classDetails) {
      addToCart(classDetails);
      Alert.alert("Thành Công", `Đã thêm "${classDetails.type}" vào giỏ hàng!`);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  }

  if (!classDetails) {
    return <View style={styles.center}><Text>Không tìm thấy thông tin lớp học.</Text></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{classDetails.type}</Text>
      <Text style={styles.detailItem}>Mô tả: {classDetails.description}</Text>
      <Text style={styles.detailItem}>Lịch học: {classDetails.dayofweek} lúc {classDetails.time}</Text>
      <Text style={styles.detailItem}>Trình độ: {classDetails.level}</Text>
      <Text style={styles.detailItem}>Sức chứa: {classDetails.capacity} người</Text>
      <Text style={styles.detailItem}>Thời lượng: {classDetails.duration} phút</Text>
      <Text style={styles.price}>Giá: £{classDetails.price.toFixed(2)}</Text>
      <Button title="Thêm vào Giỏ Hàng" onPress={handleAddToCart} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: 'white' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  detailItem: { fontSize: 16, marginBottom: 10 },
  price: { fontSize: 20, fontWeight: 'bold', color: '#4CAF50', marginVertical: 20, textAlign: 'center' },
});

export default ClassDetailsScreen;