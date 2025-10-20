// app/(drawer)/exams/_layout.tsx
import { Stack } from "expo-router";

export default function ExamsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // ✅ 커스텀 헤더 직접 쓸 예정
        animation: "slide_from_right",
      }}
    />
  );
}
