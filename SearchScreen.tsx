import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './App';
import { ClassInstance } from './CartContext';

type SearchNavigationProp = StackNavigationProp<RootStackParamList, 'Search'>;

const SearchScreen = (): React.JSX.Element => {
  const navigation = useNavigation<SearchNavigationProp>();
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<ClassInstance[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setResults([]);
      setSearched(true);
      return;
    }
    setLoading(true);
    setSearched(true);
    setResults([]);

    const capitalize = (str: string): string => {
      if (!str) return '';
      return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    };

    
    const capitalizedTerm = capitalize(searchTerm.trim());
    console.log("Searching with Capitalized keyword:", capitalizedTerm);

    try {
      const dayQuery = firestore().collection('yoga_courses').where('dayofweek', '>=', capitalizedTerm).where('dayofweek', '<=', capitalizedTerm + '\uf8ff').get();
      const timeQuery = firestore().collection('yoga_courses').where('time', '>=', searchTerm.trim()).where('time', '<=', searchTerm.trim() + '\uf8ff').get();
      
      const [dayResults, timeResults] = await Promise.all([dayQuery, timeQuery]);
      
      const coursesMap = new Map<string, any>();
      dayResults.forEach(doc => coursesMap.set(doc.id, { id: doc.id, ...doc.data() }));
      timeResults.forEach(doc => coursesMap.set(doc.id, { id: doc.id, ...doc.data() }));

      const uniqueCourseIds = Array.from(coursesMap.keys());
      console.log("Found course IDs:", uniqueCourseIds);

      if (uniqueCourseIds.length === 0) {
        setLoading(false);
        return;
      }

      const instancesSnapshot = await firestore().collection('class_instances').where('course_id', 'in', uniqueCourseIds.slice(0, 30)).get();

      const finalResults: ClassInstance[] = [];
      instancesSnapshot.forEach(doc => {
        const instanceData = { id: doc.id, ...doc.data() } as ClassInstance;
        
        const parentCourse = coursesMap.get(instanceData.course_id.toString());

        if (parentCourse) {
          instanceData.courseInfo = {
            type: parentCourse.type,
            price: parentCourse.price,
            dayofweek: parentCourse.dayofweek,
            time: parentCourse.time
          };
          finalResults.push(instanceData);
        }
      });
      
      console.log("Final results:", finalResults);
      setResults(finalResults);

    } catch (error) {
      console.error("Error during search: ", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Enter day or time (e.g., Monday, 07:00)"
        value={searchTerm}
        onChangeText={setSearchTerm}
      />
      <Button title="Search Classes" onPress={handleSearch} />

      {loading ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <FlatList
          style={styles.resultsList}
          data={results}
          keyExtractor={item => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>{searched ? 'No classes found.' : 'Enter a keyword and press search.'}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.resultItem} 
              onPress={() => navigation.navigate('CourseDetails', { courseId: item.course_id.toString() })}
            >
              <Text style={styles.itemTitle}>{item.courseInfo?.type || 'Unknown course'}</Text>
              <Text style={styles.itemSubtitle}>Schedule: {item.courseInfo?.dayofweek} at {item.courseInfo?.time}</Text>
              <Text>Specific date: {item.date}</Text>
              <Text>Teacher: {item.teacher}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  input: { height: 45, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, paddingHorizontal: 15, marginBottom: 15 },
  loader: { marginTop: 30 },
  resultsList: { marginTop: 20 },
  resultItem: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 8, marginBottom: 10 },
  itemTitle: { 
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
  },
  itemSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  emptyText: { textAlign: 'center', marginTop: 40, color: 'gray', fontSize: 16 }
});

export default SearchScreen;
