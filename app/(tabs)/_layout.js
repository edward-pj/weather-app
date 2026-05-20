import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBarStyle,
      }}
    >
           

      <Tabs.Screen
        name="cities"
        options={{
          title: "Cities",
          tabBarIcon: ({ focused, color, size }) => (
            <View style={focused ? styles.activeIconWrapper : null}>
              <Ionicons
                name={focused ? "list" : "list-outline"}
                size={focused ? 26 : size}
                color={focused ? "#fff" : "#1e3a8a"}
              />
            </View>
          ),
        }}
      />

       <Tabs.Screen
        name="index"
        options={{
          title: "Weather",
          tabBarIcon: ({ focused, color, size }) => (
            <View style={focused ? styles.activeIconWrapper : null}>
              <Ionicons
                name={focused ? "cloud" : "cloud-outline"}
                size={focused ? 26 : size}
                color={focused ? "#fff" : "#1e3a8a"}
              />
            </View>
          ),
        }}
      />

      <Tabs.Screen
        name="search"
        options={{
          title: "Search",
          tabBarIcon: ({ focused, color, size }) => (
            <View style={focused ? styles.activeIconWrapper : null}>
              <Ionicons
                name={focused ? "search" : "search-outline"}
                size={focused ? 26 : size}
                color={focused ? "#fff" : "#1e3a8a"}
              />
            </View>
          ),
        }}
      />
      
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarStyle: {
    position: "absolute",
    left: 20,
    right: 20,
    height: 70,
    borderRadius: 40,
    backgroundColor: "#fff",
    borderTopWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 10,
    paddingHorizontal: 30,
    paddingTop: 15,
    marginBottom: 25,
    marginLeft: 15,
    marginRight: 15,
  },
  activeIconWrapper: {
    backgroundColor: "#1e3a8a",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    width: 100,
    height: 55,
    elevation: 10,
  },
});
