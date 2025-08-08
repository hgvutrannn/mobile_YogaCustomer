import 'react-native-gesture-handler';
import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { CartProvider } from './CartContext';

import CourseListScreen from './CourseListScreen';
import CourseDetailsScreen from './CourseDetailsScreen';
import ShoppingCartScreen from './ShoppingCartScreen';
import MyBookingsScreen from './MyBookingsScreen';
import SearchScreen from './SearchScreen';

export type RootStackParamList = {
  CourseList: undefined; 
  CourseDetails: { courseId: string };
  ShoppingCart: undefined;
  MyBookings: undefined;
  Search: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const App = (): React.JSX.Element => {
  return (
    <CartProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="CourseList"
          screenOptions={{
            headerStyle: { backgroundColor: '#f4511e' },
            headerTintColor: '#fff',
            headerTitleStyle: { fontWeight: 'bold' },
            headerTitleAlign: 'left', // Align title to the left
          }}
        >
          <Stack.Screen 
            name="CourseList" 
            component={CourseListScreen} 
            options={({ navigation }) => ({
              title: 'Yoga Courses',
              headerRight: () => (
          <View style={styles.headerButtonContainer}> 
            <TouchableOpacity
              onPress={() => navigation.navigate('Search')} 
              style={styles.headerButton}
            >
              <Text style={styles.headerButtonText}>Search</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('ShoppingCart')}
              style={styles.headerButton}
            >
              <Text style={styles.headerButtonText}>Cart</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('MyBookings')}
              style={styles.headerButton}
            >
              <Text style={styles.headerButtonText}>Booked</Text>
            </TouchableOpacity>
          </View>
              ),
            })}
          />
          <Stack.Screen 
            name="Search" 
            component={SearchScreen} 
            options={{ title: 'Find a class' }} 
          />
          <Stack.Screen 
            name="CourseDetails" 
            component={CourseDetailsScreen} 
            options={{ title: 'Course Details' }} 
          />
          <Stack.Screen 
            name="ShoppingCart" 
            component={ShoppingCartScreen} 
            options={{ title: 'Your Shopping Cart' }} 
          />
           <Stack.Screen 
            name="MyBookings" 
            component={MyBookingsScreen} 
            options={{ title: 'Booked Class' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
};

const styles = StyleSheet.create({
  headerButtonContainer: {
    flexDirection: 'row',
  },
  headerButton: {
    marginHorizontal: 10,
    padding: 5,
    backgroundColor: '#ff7043', // Added background color
    borderRadius: 5, // Added border radius for rounded corners
  },
  headerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default App;