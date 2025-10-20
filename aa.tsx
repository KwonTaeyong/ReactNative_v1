import { MaterialCommunityIcons } from "@expo/vector-icons";
import { createDrawerNavigator } from "@react-navigation/drawer";
import ProblemsPage from "./_problems/index"; // ✅ 경로 변경 (언더스코어 포함)
import ExamsPage from "./exams/index";
import Dashboard from "./index";

const Drawer = createDrawerNavigator();

export default function DrawerLayout() {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: "#6C63FF",
        drawerLabelStyle: { fontSize: 15 },
      }}
    >
      {/* ✅ 메인 */}
      <Drawer.Screen
        name="dashboard"
        options={{
          title: "메인",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="view-dashboard-outline"
              size={size}
              color={color}
            />
          ),
        }}
        component={Dashboard}
      />

      {/* ✅ 시험 관리 */}
      <Drawer.Screen
        name="exams"
        options={{
          title: "시험 관리",
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="clipboard-text-outline"
              size={size}
              color={color}
            />
          ),
        }}
        component={ExamsPage}
      />

      {/* ✅ 문제 관리 (폴더명은 _problems지만 title로 표시 변경) */}
      <Drawer.Screen
        name="_problems"
        options={{
          title: "문제 관리", // ✅ 여기 표시되는 이름
          drawerIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="file-document-edit-outline"
              size={size}
              color={color}
            />
          ),
        }}
        component={ProblemsPage}
      />
    </Drawer.Navigator>
  );
}
