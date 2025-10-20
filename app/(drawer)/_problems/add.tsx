import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ScrollView } from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import api from "../../../hooks/useApi";

export default function ProblemAdd() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [difficulty, setDifficulty] = useState("중");

  const handleSave = async () => {
    try {
      await api.post("/problem/insert", { content, difficulty });
      alert("문제가 등록되었습니다.");
      router.back();
    } catch (err) {
      console.log(err);
      alert("등록 실패");
    }
  };

  return (
    <ScrollView style={{ padding: 20 }}>
      <Text variant="titleLarge">신규 문제 작성</Text>
      <TextInput
        label="문제 내용"
        value={content}
        onChangeText={setContent}
        multiline
        style={{ marginTop: 10 }}
      />
      <TextInput
        label="난이도"
        value={difficulty}
        onChangeText={setDifficulty}
        style={{ marginTop: 10 }}
      />
      <Button
        mode="contained"
        onPress={handleSave}
        style={{ marginTop: 20, backgroundColor: "#6C63FF" }}
      >
        저장
      </Button>
    </ScrollView>
  );
}
