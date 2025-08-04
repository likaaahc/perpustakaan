import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import History from "../pages/History";
import FormScreen from "../pages/FormScreen";

const Stack = createNativeStackNavigator();

export default function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HistoryHome" component={History} />
      <Stack.Screen name="FormScreen" component={FormScreen} />
    </Stack.Navigator>
  );
}
