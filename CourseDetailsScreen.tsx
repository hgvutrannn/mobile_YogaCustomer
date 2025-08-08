import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, FlatList, Button } from 'react-native';
import firestore from '@react-native-firebase/firestore';
// Import these two to fix the 'any' type error
import { useRoute, RouteProp } from '@react-navigation/native';
import { RootStackParamList } from './App'; // Assuming App.tsx exports this type

import { YogaCourse, ClassInstance, useCart } from './CartContext';

// Define the type for the route parameters to solve the 'any' type error
type CourseDetailsRouteProp = RouteProp<RootStackParamList, 'CourseDetails'>;

const CourseDetailsScreen = (): React.JSX.Element => {
  // Use the typed RouteProp here
  const route = useRoute<CourseDetailsRouteProp>();
  const { courseId } = route.params;
  const { addToCart } = useCart();

  const [loading, setLoading] = useState<boolean>(true);
  const [course, setCourse] = useState<YogaCourse | null>(null);
  const [instances, setInstances] = useState<ClassInstance[]>([]);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      try {
        const courseDoc = await firestore().collection('yoga_courses').doc(courseId).get();
        if (!courseDoc.exists) {
          throw new Error("Course not found");
        }
        const courseData = { id: courseDoc.id, ...courseDoc.data() } as YogaCourse;
        setCourse(courseData);

        const instancesSnapshot = await firestore().collection('class_instances').where('course_id', '==', parseInt(courseId, 10)).get();
        
        // --- THIS IS THE FIX for Error 1 ---
        // Use .map() which returns a new array, instead of .forEach() which returns void.
        const instancesData: ClassInstance[] = instancesSnapshot.docs.map(doc => {
          const data = doc.data();
          const instance: ClassInstance = {
            id: doc.id,
            _course_id: data._course_id,
            date: data.date,
            teacher: data.teacher,
            comment: data.comment,
            courseInfo: {
              type: courseData.type,
              price: courseData.price,
              dayofweek: courseData.dayofweek,
              time: courseData.time,
            }
          };
          return instance;
        });
        
        setInstances(instancesData);

      } catch (error) { // This is the standard way to write a catch block
        console.error("Failed to fetch course details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetails();
  }, [courseId]);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" /></View>;
  }

  if (!course) {
    return <View style={styles.center}><Text>Not found any available classes</Text></View>;
  }

  // The rest of the file (the return statement with JSX and styles) remains unchanged.
  // It should be identical to the version from the last correct answer.
  return (
    <ScrollView style={styles.container}>
      <View style={styles.courseInfoContainer}>
        <View style={styles.row}>
          <Text style={styles.title}>{course.type}</Text>
          <Text style={styles.price}>Price: £{course.price.toFixed(2)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.infoText}>Time: {course.time}</Text>
          <Text style={styles.infoText}>On: {course.dayofweek}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.infoText}>Level: {course.level}</Text>
          <Text style={styles.infoText}>Capacity: {course.capacity}</Text>
          <Text style={styles.infoText}>Duration: {course.duration} mins</Text>
        </View>
        <Text style={styles.detailsText}>{course.description}</Text>
      </View>

      <Text style={styles.listHeader}>List of Classes</Text>
      {instances.length > 0 ? (
        <FlatList
          data={instances}
          keyExtractor={item => item.id}
          scrollEnabled={false} 
          renderItem={({ item }) => (
            <View style={styles.instanceItem}>
              <Text style={styles.instanceInfo}>Day: {item.date}</Text>
              <Text style={styles.instanceInfo}>Teacher: {item.teacher}</Text>
              <Text style={styles.instanceInfo}>Comment: {item.comment || 'No Comment'}</Text>
              <View style={styles.buttonContainer}>
                <Button title="Add to cart" onPress={() => addToCart(item)} />
              </View>
            </View>
          )}
        />
      ) : (
        <Text style={styles.noInstancesText}>No available classes for this course right now!</Text>
      )}
    </ScrollView>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  courseInfoContainer: {
    padding: 20,
    borderBottomWidth: 8,
    borderBottomColor: '#f5f5f5',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  infoText: {
    fontSize: 15,
    color: '#555',
  },
  detailsText: {
    fontSize: 15,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 8,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  listHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 20,
    marginLeft: 20,
    marginBottom: 10,
  },
  instanceItem: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  instanceInfo: {
    fontSize: 15,
    marginBottom: 5,
  },
  buttonContainer: {
    marginTop: 10,
    alignSelf: 'flex-end',
  },
  noInstancesText: {
    textAlign: 'center',
    color: 'gray',
    margin: 20,
    fontSize: 15,
  },
});


export default CourseDetailsScreen;