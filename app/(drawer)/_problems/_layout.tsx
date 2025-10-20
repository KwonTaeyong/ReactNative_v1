// app/(drawer)/_problems/_layout.tsx
import { Stack } from "expo-router";

export default function ProblemsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // ✅ 커스텀 헤더를 직접 쓸 거면 false
        animation: "slide_from_right",
      }}
    />
  );
}
