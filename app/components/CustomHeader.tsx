import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { DrawerNavigationProp } from "@react-navigation/drawer";
import { DrawerActions, useNavigation } from "@react-navigation/native";
import React from "react";
import { Platform, Text, TouchableOpacity, View } from "react-native";

export default function CustomHeader({ title }: { title: string }) {
  const navigation = useNavigation<DrawerNavigationProp<any>>();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#6C63FF",
        paddingVertical: Platform.OS === "ios" ? 18 : 14,
        paddingHorizontal: 16,
        borderBottomLeftRadius: 18, // ✅ 왼쪽 아래 모서리 둥글게
        borderBottomRightRadius: 18, // ✅ 오른쪽 아래 모서리 둥글게
        elevation: 5,
        shadowColor: "#000",
        shadowOpacity: 0.12,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      }}
    >
      {/* ✅ Drawer 열기 버튼 */}
      <TouchableOpacity
        onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="menu" size={26} color="#fff" />
      </TouchableOpacity>

      {/* ✅ 페이지 타이틀 */}
      <Text
        style={{
          color: "#fff",
          fontSize: 18,
          fontWeight: "600",
          marginLeft: 12,
        }}
      >
        {title}
      </Text>

      {/* ✅ 설정 버튼 */}
      <View style={{ flex: 1, alignItems: "flex-end" }}>
        <TouchableOpacity onPress={() => alert("설정 준비 중!")}>
          <MaterialCommunityIcons name="cog-outline" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
