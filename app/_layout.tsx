import { Drawer } from "expo-router/drawer";

export default function RootLayout() {
  return (
    <Drawer
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: "#6C63FF",
        drawerLabelStyle: { fontSize: 15 },
      }}
    />
  );
}
