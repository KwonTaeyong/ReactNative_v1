import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { BarChart, PieChart } from "react-native-chart-kit";
import { Divider, Text } from "react-native-paper";
import Animated, { FadeInDown } from "react-native-reanimated";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import CustomHeader from "../components/CustomHeader";

export default function Dashboard() {
  const { width } = useWindowDimensions();
  const chartWidth = width - 40;

  const [stats, setStats] = useState({
    total: 0,
    ongoing: 0,
    ended: 0,
    draft: 0,
    thisWeek: 0,
  });
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<number[]>([]);
  const [subjectData, setSubjectData] = useState<any[]>([]);
  const [attendStats, setAttendStats] = useState({
    totalStudent: 0,
    attended: 0,
    notAttended: 0,
    avgTime: 0,
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get("http://192.168.1.224:4000/api/dashboard");
        const { stats, upcoming, monthly, subjectStats, attendStats } = res.data;

        const trimmedSubjectStats = subjectStats.map((row: any, i: number) => ({
          name:
            row.name.length > 12 ? row.name.substring(0, 12) + "…" : row.name,
          count: row.count,
          color: ["#7667FF", "#FF8A65", "#4DB6AC", "#FFD54F", "#64B5F6"][i % 5],
          legendFontColor: "#333",
          legendFontSize: 12,
        }));

        setStats(stats);
        setUpcoming(upcoming);
        setMonthlyData(monthly);
        setSubjectData(trimmedSubjectStats);
        setAttendStats(attendStats);
      } catch (err) {
        console.error("📛 대시보드 데이터 불러오기 실패:", err);
      }
    };
    fetchDashboard();
  }, []);

  const statCards = [
    { title: "전체 시험", value: stats.total, color: "#FF7B7B", icon: "file-document-outline" },
    { title: "진행 중", value: stats.ongoing, color: "#4DD0E1", icon: "clock-outline" },
    { title: "종료됨", value: stats.ended, color: "#7986CB", icon: "check-circle-outline" },
    { title: "작성 중", value: stats.draft, color: "#FFD54F", icon: "pencil-outline" },
    { title: "이번주 예정", value: stats.thisWeek, color: "#81C784", icon: "calendar-week-outline" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: "#F6F8FB" }}>
      {/* ✅ 반투명 그라데이션 헤더 */}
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
        <CustomHeader title="메인" />
      </LinearGradient>

      <ScrollView
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingTop: 12,
        }}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* ✅ 상단 카드 */}
        <Animated.View
          entering={FadeInDown.duration(400)}
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          {statCards.map((card, i) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.9}
              style={{
                width: "48%",
                backgroundColor: "#fff",
                borderRadius: 16,
                paddingVertical: 18,
                paddingHorizontal: 14,
                marginBottom: 12,
                shadowColor: card.color,
                shadowOpacity: 0.2,
                shadowOffset: { width: 0, height: 3 },
                shadowRadius: 6,
                elevation: 4,
                borderWidth: 1,
                borderColor: `${card.color}33`,
              }}
            >
              <View
                style={{
                  backgroundColor: `${card.color}22`,
                  alignSelf: "flex-start",
                  borderRadius: 8,
                  padding: 6,
                  marginBottom: 8,
                }}
              >
                <Icon name={card.icon} size={22} color={card.color} />
              </View>

              <Text
                variant="headlineSmall"
                style={{
                  color: card.color,
                  fontWeight: "bold",
                  fontSize: 20,
                }}
              >
                {card.value}
              </Text>
              <Text style={{ color: "#555", marginTop: 4 }}>{card.title}</Text>
            </TouchableOpacity>
          ))}
        </Animated.View>

        {/* ✅ 다가오는 시험 */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(400)}
          style={{
            backgroundColor: "#fff",
            borderRadius: 16,
            padding: 16,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="calendar-outline" size={22} color="#6C63FF" />
            <Text
              variant="titleMedium"
              style={{ color: "#333", fontWeight: "bold", marginLeft: 8 }}
            >
              다가오는 시험
            </Text>
          </View>
          <Divider style={{ marginVertical: 8, backgroundColor: "#EEE" }} />
          {upcoming.length === 0 ? (
            <Text style={{ color: "#777" }}>예정된 시험이 없습니다.</Text>
          ) : (
            upcoming.map((exam, i) => (
              <Text key={i} style={{ color: "#444", marginBottom: 6 }}>
                • {exam.exam_nm} — {exam.exam_start_dt.split(" ")[0]}
              </Text>
            ))
          )}
        </Animated.View>

        {/* ✅ 월별 시험 생성 추이 */}
        <Animated.View
          entering={FadeInDown.delay(200).duration(400)}
          style={{
            backgroundColor: "#fff",
            borderRadius: 16,
            padding: 14,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="chart-bar" size={22} color="#42A5F5" />
            <Text
              variant="titleMedium"
              style={{ color: "#333", fontWeight: "bold", marginLeft: 8 }}
            >
              월별 시험 생성 추이
            </Text>
          </View>
          <BarChart
            data={{
              labels: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
              datasets: [{ data: monthlyData }],
            }}
            width={chartWidth - 20}
            height={220}
            fromZero
            showValuesOnTopOfBars
            chartConfig={{
              backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(63, 81, 181, ${opacity})`,
              labelColor: () => "#777",
              barPercentage: 0.6,
            }}
            style={{ borderRadius: 12, marginTop: 10 }}
          />
        </Animated.View>

        {/* ✅ 과목별 시험 분포 */}
        <Animated.View
          entering={FadeInDown.delay(300).duration(400)}
          style={{
            backgroundColor: "#fff",
            borderRadius: 16,
            padding: 14,
            marginBottom: 20,
            shadowColor: "#000",
            shadowOpacity: 0.05,
            shadowOffset: { width: 0, height: 2 },
            shadowRadius: 3,
            elevation: 2,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="chart-pie" size={22} color="#FF7043" />
            <Text
              variant="titleMedium"
              style={{ color: "#333", fontWeight: "bold", marginLeft: 8 }}
            >
              과목별 시험 분포
            </Text>
          </View>

          <PieChart
            data={subjectData}
            width={chartWidth - 20}
            height={200}
            accessor="count"
            backgroundColor="transparent"
            chartConfig={{
              color: (opacity = 1) => `rgba(33, 33, 33, ${opacity})`,
            }}
            paddingLeft={"10"}
            hasLegend={false}
            absolute
          />

          <View style={{ marginTop: 10 }}>
            {subjectData.map((item, i) => (
              <View
                key={i}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 4,
                }}
              >
                <View
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: item.color,
                    marginRight: 6,
                  }}
                />
                <Text style={{ color: "#444" }}>{item.name}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
