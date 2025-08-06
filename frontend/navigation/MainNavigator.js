import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';

// Import screens
import HomeScreen from '../screens/main/HomeScreen';
import ItemsScreen from '../screens/main/ItemsScreen';
import BorrowRequestsScreen from '../screens/main/BorrowRequestsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import ItemDetailScreen from '../screens/main/ItemDetailScreen';
import CreateItemScreen from '../screens/main/CreateItemScreen';
import BorrowRequestDetailScreen from '../screens/main/BorrowRequestDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Items Stack Navigator
const ItemsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ItemsList" 
        component={ItemsScreen}
        options={{ title: 'Browse Items' }}
      />
      <Stack.Screen 
        name="ItemDetail" 
        component={ItemDetailScreen}
        options={{ title: 'Item Details' }}
      />
      <Stack.Screen 
        name="CreateItem" 
        component={CreateItemScreen}
        options={{ title: 'Add New Item' }}
      />
    </Stack.Navigator>
  );
};

// Borrow Requests Stack Navigator
const BorrowRequestsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="BorrowRequestsList" 
        component={BorrowRequestsScreen}
        options={{ title: 'My Requests' }}
      />
      <Stack.Screen 
        name="BorrowRequestDetail" 
        component={BorrowRequestDetailScreen}
        options={{ title: 'Request Details' }}
      />
    </Stack.Navigator>
  );
};

const MainNavigator = () => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
            return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
          } else if (route.name === 'Items') {
            iconName = focused ? 'inventory' : 'inventory-2';
            return <MaterialIcons name={iconName} size={size} color={color} />;
          } else if (route.name === 'Requests') {
            iconName = focused ? 'swap-horiz' : 'swap-horiz';
            return <MaterialIcons name={iconName} size={size} color={color} />;
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
            return <MaterialIcons name={iconName} size={size} color={color} />;
          }
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.surface,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen 
        name="Items" 
        component={ItemsStack}
        options={{ 
          title: 'Items',
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Requests" 
        component={BorrowRequestsStack}
        options={{ 
          title: 'Requests',
          headerShown: false,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator; 