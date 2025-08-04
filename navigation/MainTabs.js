import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";

import Home from "../pages/Home";
import Library from "../pages/Library";
import HistoryStack from "./HistoryStack";
import Account from "../pages/Account";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: "#000", height: 60 },
        tabBarActiveTintColor: "#ffcc00",
        tabBarInactiveTintColor: "#ffffff",
        tabBarIcon: ({ focused, color, size }) => {
          const icons = {
            Home: focused ? "home" : "home-outline",
            Library: focused ? "book" : "book-outline",
            History: focused ? "time" : "time-outline",
            Account: focused ? "person" : "person-outline",
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Library" component={Library} />
      <Tab.Screen name="History" component={HistoryStack} />
      <Tab.Screen name="Account" component={Account} />
    </Tab.Navigator>
  );
}
