import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, TouchableOpacity, View } from "react-native";
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  FAB,
  Searchbar,
  Text,
} from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import api from "../../../hooks/useApi";
import CustomHeader from "../../components/CustomHeader";

type Problem = {
  problemCd: string;
  subjectName: string;
  level: number;
  content: string;
  createdAt: string;
};

export default function ProblemList() {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const router = useRouter();

  useEffect(() => {
    loadProblems();
  }, [page]);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/problems?page=${page}&limit=20&q=${q}`);
      const { data, totalPages } = res.data;
      setProblems(data);
      setTotalPages(totalPages);
    } catch (err) {
      console.log("❌ 문제 목록 불러오기 실패:", err);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNextPage = () => {
    if (page < totalPages) setPage(page + 1);
  };

  const renderDifficulty = (level: number) => {
    switch (level) {
      case 1:
        return <Chip compact style={{ backgroundColor: "#E3F2FD" }}>하</Chip>;
      case 2:
        return <Chip compact style={{ backgroundColor: "#FFF9C4" }}>중</Chip>;
      case 3:
        return <Chip compact style={{ backgroundColor: "#FFCDD2" }}>상</Chip>;
      default:
        return <Chip compact style={{ backgroundColor: "#EEEEEE" }}>-</Chip>;
    }
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} />;

  return (
    <View style={{ flex: 1, backgroundColor: "#F6F8FB" }}>
      {/* ✅ 상단 헤더 */}
      <LinearGradient
        colors={["#6C63FFEE", "#5AB9EAEE"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: "100%",
          paddingTop: 45,
          paddingBottom: 12,
          paddingHorizontal: 16,
          elevation: 6,
        }}
      >
        <CustomHeader title="문제 관리" />
      </LinearGradient>

      {/* ✅ 검색창 */}
      <View style={{ padding: 12 }}>
        <Searchbar
          placeholder="문제 내용 또는 과목명 검색"
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => {
            setPage(1);
            loadProblems();
          }}
          style={{
            borderRadius: 16,
            backgroundColor: "#fff",
            elevation: 3,
          }}
          icon="magnify"
        />
      </View>

      {/* ✅ 문제 리스트 */}
      <FlatList
        data={problems}
        keyExtractor={(item) => item.problemCd}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push(`/problems/${item.problemCd}`)}
          >
            <Card
              style={{
                marginVertical: 6,
                borderRadius: 14,
                backgroundColor: "#fff",
                elevation: 3,
                shadowColor: "#6C63FF",
                shadowOpacity: 0.15,
                shadowRadius: 3,
              }}
            >
              <Card.Content>
                {/* 상단 */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 6,
                  }}
                >
                  <Text
                    variant="titleMedium"
                    style={{ fontWeight: "700", color: "#333" }}
                  >
                    {item.problemCd}
                  </Text>
                  {renderDifficulty(item.level)}
                </View>

                {/* 문제 내용 */}
                <Text
                  numberOfLines={2}
                  style={{ color: "#555", fontSize: 14, marginBottom: 6 }}
                >
                  {item.content.replace(/<[^>]*>/g, "")}
                </Text>

                {/* 하단 정보 */}
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Icon name="book-outline" size={14} color="#888" />
                    <Text style={{ color: "#888", marginLeft: 4, fontSize: 12 }}>
                      {item.subjectName || "미지정"}
                    </Text>
                  </View>
                  <Text style={{ color: "#999", fontSize: 12 }}>
                    등록일 {item.createdAt}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        )}
      />

      {/* ✅ 하단 고정 페이지네이션 */}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: "#fff",
          borderTopWidth: 1,
          borderTopColor: "#E0E0E0",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 25,
          paddingVertical: 12,
          elevation: 10,
        }}
      >
        <Button
          mode="text"
          icon="chevron-left"
          disabled={page === 1}
          onPress={handlePrevPage}
          textColor="#6C63FF"
          labelStyle={{ fontSize: 14, fontWeight: "600" }}
        >
          이전
        </Button>

        <Text style={{ fontSize: 14, color: "#333", fontWeight: "500" }}>
          {page} / {totalPages}
        </Text>

        <Button
          mode="text"
          icon="chevron-right"
          contentStyle={{ flexDirection: "row-reverse" }}
          disabled={page === totalPages}
          onPress={handleNextPage}
          textColor="#6C63FF"
          labelStyle={{ fontSize: 14, fontWeight: "600" }}
        >
          다음
        </Button>
      </View>

      {/* ✅ 문제 추가 버튼 */}
      <FAB
        icon="plus"
        style={{
          position: "absolute",
          bottom: 70,
          right: 20,
          backgroundColor: "#6C63FF",
          elevation: 6,
        }}
        onPress={() => router.push("/problems/add")}
      />
    </View>
  );
}
