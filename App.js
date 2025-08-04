import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import Open from "./pages/Open";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MainTabs from "./navigation/MainTabs";
import FormScreen from "./pages/FormScreen";
import Home from "./pages/Home";
import UpdateReview from "./pages/UpdateReview";
import { LanguageProvider } from "./util/LanguageContext"; // ⬅️ import provider

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <LanguageProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Open" component={Open} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="FormScreen" component={FormScreen} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="UpdateReview" component={UpdateReview} />
        </Stack.Navigator>
      </NavigationContainer>
    </LanguageProvider>
  );
}
