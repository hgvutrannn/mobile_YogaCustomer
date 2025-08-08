import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './App';
import { YogaCourse } from './CartContext';

type CourseListNavigationProp = StackNavigationProp<RootStackParamList, 'CourseList'>;

/**
 * A dedicated component to render a single course item with a detailed, multi-row layout.
 */
const CourseItem = ({ item, onSelect }: { item: YogaCourse, onSelect: () => void }) => (
  <TouchableOpacity onPress={onSelect}>
    <View style={styles.itemContainer}>

      {/* Row 1: Title and Price */}
      <View style={styles.row}>
        <Text style={styles.title}>{item.type}</Text>
        <Text style={styles.price}>Price: £{item.price.toFixed(2)}</Text>
      </View>

      {/* Row 2: Time and Day of Week */}
      <View style={styles.row}>
        <Text style={styles.infoText}>Time: {item.time}</Text>
        <Text style={styles.infoText}>On: {item.dayofweek}</Text>
      </View>

      {/* Row 3: Level, Capacity, and Duration */}
      <View style={styles.row}>
        <Text style={styles.infoText}>Level: {item.level}</Text>
        <Text style={styles.infoText}>Capacity: {item.capacity}</Text>
        <Text style={styles.infoText}>Duration: {item.duration} mins</Text>
      </View>

      {/* Row 4: Details/Description */}
      <Text style={styles.detailsText}>{item.description}</Text>

    </View>
  </TouchableOpacity>
);

const CourseListScreen = (): React.JSX.Element => {
  const navigation = useNavigation<CourseListNavigationProp>();
  const [loading, setLoading] = useState<boolean>(true);
  const [courses, setCourses] = useState<YogaCourse[]>([]);

  useEffect(() => {
    const subscriber = firestore()
      .collection('yoga_courses')
      .onSnapshot(querySnapshot => {
        const coursesData: YogaCourse[] = [];
        querySnapshot.forEach(documentSnapshot => {
          // Ensure all required fields exist to prevent runtime errors
          const data = documentSnapshot.data();
          if (data && data.type && data.price !== undefined && data.time && data.dayofweek && data.level && data.capacity !== undefined && data.duration !== undefined && data.description) {
            coursesData.push({
              id: documentSnapshot.id,
              ...data,
            } as YogaCourse);
          }
        });
        setCourses(coursesData);
        setLoading(false);
      }, error => {
        console.error("Error fetching courses: ", error);
        setLoading(false);
      });
    return () => subscriber();
  }, []);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={courses}
        renderItem={({ item }) => (
          <CourseItem
            item={item}
            onSelect={() => navigation.navigate('CourseDetails', { courseId: item.id })}
          />
        )}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingVertical: 8 }} // Add some padding to the list container
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  itemContainer: {
    backgroundColor: 'white',
    padding: 15,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 10,
    elevation: 3, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1, // Allow title to take up space and wrap if needed
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  infoText: {
    fontSize: 14,
    color: '#555',
  },
  detailsText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
});

export default CourseListScreen;