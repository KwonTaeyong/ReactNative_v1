import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  View,
} from "react-native";
import { Button, Card, Chip, FAB, Searchbar, Text } from "react-native-paper";
import CustomHeader from "../../components/CustomHeader";

const API_BASE = "http://192.168.1.224:4000"; // ✅ 서버 주소

type Exam = {
  id: string;
  name: string;
  subject: string;
  date: string;
  enterDone: string;
  startAt: string;
};

type SortKey = "date" | "name" | "subject";

export default function ExamsPage() {
  const router = useRouter();

  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(false);
  const [exams, setExams] = useState<Exam[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const PER_PAGE = 20;

  // ✅ 시험 목록 요청
  const fetchExams = async (pageNum: number, keyword: string) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/exams`, {
        params: { page: pageNum, limit: PER_PAGE, q: keyword },
      });

      const data = res.data.data.map((row: any) => {
        const dt = row.exam_enter_dt ? new Date(row.exam_enter_dt) : null;
        return {
          id: row.exam_cd,
          name: row.exam_nm,
          subject: row.exam_subject_nm,
          date: dt ? dt.toISOString().split("T")[0] : "-",
          enterDone: dt ? dt.toTimeString().slice(0, 5) : "-",
          startAt: "-",
        };
      });

      setExams(data);
      setTotalPages(res.data.totalPages);
      setPage(pageNum);
    } catch (err) {
      console.error("📛 시험 목록 API 에러:", err);
    } finally {
      setLoading(false);
    }
  };

  // ✅ 검색 및 초기 로딩
  useEffect(() => {
    const delay = setTimeout(() => {
      fetchExams(1, q);
    }, 400);
    return () => clearTimeout(delay);
  }, [q]);

  // ✅ 정렬
  const sortedExams = useMemo(() => {
    const rows = [...exams];
    rows.sort((a, b) => {
      const dir = sortAsc ? 1 : -1;
      if (sortKey === "date") return (a.date > b.date ? 1 : -1) * dir;
      if (sortKey === "name") return (a.name > b.name ? 1 : -1) * dir;
      if (sortKey === "subject") return (a.subject > b.subject ? 1 : -1) * dir;
      return 0;
    });
    return rows;
  }, [sortKey, sortAsc, exams]);

  // ✅ 페이지 이동
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchExams(newPage, q);
    }
  };

  if (loading && exams.length === 0)
    return <ActivityIndicator style={{ marginTop: 50 }} />;

  return (
    <View style={{ flex: 1, backgroundColor: "#F7F8FA" }}>
      {/* ✅ 상단 보라 헤더 */}
      <LinearGradient
        colors={["#6C63FFEE", "#5AB9EAEE"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: "100%",
          paddingTop: 45,
          paddingBottom: 12,
          paddingHorizontal: 16,
          elevation: 4,
        }}
      >
        <CustomHeader title="시험 관리" />
      </LinearGradient>

      {/* ✅ 본문 */}
      <FlatList
        data={sortedExams}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/exams/${item.id}`)} // ✅ 상세 페이지 이동
            activeOpacity={0.85}
          >
            <Card
              style={{
                marginBottom: 12,
                borderRadius: 16,
                elevation: 2,
                backgroundColor: "#fff",
                shadowColor: "#000",
                shadowOpacity: 0.08,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
              }}
            >
              <Card.Content>
                <Text
                  variant="titleMedium"
                  style={{ fontWeight: "bold", color: "#333" }}
                >
                  {item.name}
                </Text>
                <Text variant="bodySmall" style={{ opacity: 0.7, marginTop: 2 }}>
                  {item.subject} · {item.date}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    marginTop: 6,
                  }}
                >
                  <Text style={{ fontSize: 12, opacity: 0.8 }}>
                    입실: {item.enterDone}
                  </Text>
                  <Text style={{ fontSize: 12, opacity: 0.8 }}>
                    시작: {item.startAt}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        )}
        ListHeaderComponent={
          <Card
            style={{
              marginBottom: 16,
              borderRadius: 16,
              backgroundColor: "#fff",
              elevation: 2,
              shadowColor: "#000",
              shadowOpacity: 0.05,
              shadowOffset: { width: 0, height: 2 },
              shadowRadius: 3,
            }}
          >
            <View style={{ padding: 12, gap: 12 }}>
              <Searchbar
                placeholder="시험명/과목/날짜 검색"
                value={q}
                onChangeText={(t) => setQ(t)}
                style={{
                  borderRadius: 12,
                  backgroundColor: "#F2F3F8",
                }}
              />
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <Text style={{ opacity: 0.7 }}>정렬:</Text>
                <Chip
                  selected={sortKey === "date"}
                  onPress={() => setSortKey("date")}
                >
                  시험일
                </Chip>
                <Chip
                  selected={sortKey === "name"}
                  onPress={() => setSortKey("name")}
                >
                  시험명
                </Chip>
                <Chip
                  selected={sortKey === "subject"}
                  onPress={() => setSortKey("subject")}
                >
                  과목
                </Chip>
                <Chip selected={sortAsc} onPress={() => setSortAsc((s) => !s)}>
                  {sortAsc ? "오름차순" : "내림차순"}
                </Chip>
              </View>
            </View>
          </Card>
        }
        ListFooterComponent={
          loading ? (
            <ActivityIndicator style={{ marginVertical: 20 }} />
          ) : null
        }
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
          onPress={() => handlePageChange(page - 1)}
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
          onPress={() => handlePageChange(page + 1)}
          textColor="#6C63FF"
          labelStyle={{ fontSize: 14, fontWeight: "600" }}
        >
          다음
        </Button>
      </View>

      {/* ✅ 시험 추가 FAB 버튼 */}
      <FAB
        icon="plus"
        style={{
          position: "absolute",
          bottom: 70,
          right: 20,
          backgroundColor: "#6C63FF",
          elevation: 6,
        }}
        onPress={() => router.push("/exams/add")} // ✅ 추가 페이지 이동
      />
    </View>
  );
}
