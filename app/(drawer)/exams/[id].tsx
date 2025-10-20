import axios from "axios";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  ToastAndroid,
  UIManager,
  View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import {
  ActivityIndicator,
  Button,
  Card,
  Chip,
  Divider,
  Text,
  TextInput,
} from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

// ✅ Android 애니메이션 활성화
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type ExamDetail = {
  exam_cd: string;
  exam_nm: string;
  exam_subject_nm: string;
  exam_enter_dt: string;
  exam_start_dt: string;
  exam_end_dt: string;
  exam_time: number;
  exam_login_gb: string;
  exam_random: string;
  exam_auth_no: string;
  exam_email_gb: string;
};

export default function ExamDetailPage() {
  const { id } = useLocalSearchParams();
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  // ✅ 모달형 DateTimePicker 관리
  const [isPickerVisible, setPickerVisible] = useState(false);
  const [pickerField, setPickerField] = useState<null | keyof ExamDetail>(null);

  const showPicker = (field: keyof ExamDetail) => {
    setPickerField(field);
    setPickerVisible(true);
  };

  const hidePicker = () => setPickerVisible(false);

  const handleConfirm = (date: Date) => {
    if (!exam || !pickerField) return;
    const formatted = date.toISOString().slice(0, 19).replace("T", " ");
    setExam({ ...exam, [pickerField]: formatted });
    hidePicker();
  };

  const fetchExam = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://192.168.1.224:4000/api/exams/${id}`);
      setExam(res.data);
    } catch (err) {
      console.error("시험 상세 조회 실패:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchExam();
  }, [id]);

  const handleSave = async () => {
    if (!exam) return;
    try {
      await axios.put(`http://192.168.1.224:4000/api/exams/${exam.exam_cd}`, exam);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setEditing(false);
      fetchExam();
      ToastAndroid.show("✅ 저장 완료되었습니다.", ToastAndroid.SHORT);
    } catch (err) {
      console.error("시험 수정 실패:", err);
      alert("수정 중 오류가 발생했습니다.");
    }
  };

  const getStatus = () => {
    if (!exam) return "대기";
    const now = new Date().getTime();
    const start = new Date(exam.exam_start_dt).getTime();
    const end = new Date(exam.exam_end_dt).getTime();
    if (now < start) return "예정";
    if (now > end) return "종료";
    return "진행중";
  };

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 8 }}>불러오는 중...</Text>
      </View>
    );

  if (!exam)
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>시험 정보를 찾을 수 없습니다.</Text>
      </View>
    );

  const Field = ({
    label,
    value,
    icon,
    editable,
    onChange,
    isDate,
    field,
  }: {
    label: string;
    value: string;
    icon?: string;
    editable?: boolean;
    onChange?: (t: string) => void;
    isDate?: boolean;
    field?: keyof ExamDetail;
  }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontSize: 13, color: "#777", marginBottom: 4 }}>
        {label}
      </Text>
      <TextInput
        mode="outlined"
        dense
        value={value}
        onChangeText={onChange}
        editable={editable && !isDate}
        outlineColor="#E0E0E0"
        activeOutlineColor="#6C63FF"
        style={{
          backgroundColor: editable ? "#FFF" : "#F8F8FA",
        }}
        left={icon ? <TextInput.Icon icon={icon} color="#6C63FF" /> : undefined}
        right={
          isDate && editable ? (
            <TextInput.Icon
              icon="calendar-month-outline"
              onPress={() => showPicker(field!)}
            />
          ) : undefined
        }
      />
    </View>
  );

  const status = getStatus();
  const statusColor =
    status === "진행중"
      ? "#4CAF50"
      : status === "예정"
      ? "#2196F3"
      : "#FF7043";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#F6F7FB" }}
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
    >
      <Card
        style={{
          borderRadius: 20,
          backgroundColor: "#FFF",
          elevation: 2,
          paddingVertical: 18,
          paddingHorizontal: 18,
        }}
      >
        {/* 헤더 */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Icon name="clipboard-text-outline" size={26} color="#6C63FF" />
            <Text
              variant="headlineSmall"
              style={{
                marginLeft: 8,
                fontWeight: "bold",
                color: "#333",
              }}
            >
              시험 상세 정보
            </Text>
          </View>
          <Chip
            style={{
              backgroundColor: statusColor + "22",
              borderColor: statusColor,
            }}
            textStyle={{ color: statusColor, fontWeight: "bold" }}
          >
            {status}
          </Chip>
        </View>

        <Divider style={{ marginBottom: 16 }} />

        {/* 기본 정보 */}
        <Text style={{ fontWeight: "600", fontSize: 15, color: "#555", marginBottom: 8 }}>
          기본 정보
        </Text>
        <Field label="시험 코드" value={exam.exam_cd} icon="barcode" editable={false} />
        <Field
          label="시험명"
          value={exam.exam_nm}
          icon="file-document-outline"
          editable={editing}
          onChange={(t) => setExam((p) => (p ? { ...p, exam_nm: t } : p))}
        />
        <Field
          label="과목명"
          value={exam.exam_subject_nm}
          icon="book-outline"
          editable={editing}
          onChange={(t) => setExam((p) => (p ? { ...p, exam_subject_nm: t } : p))}
        />

        {/* 시간 정보 */}
        <Text style={{ fontWeight: "600", fontSize: 15, color: "#555", marginTop: 16 }}>
          시간 정보
        </Text>
        <Divider style={{ marginBottom: 8 }} />
        <Field
          label="입실 일시"
          value={exam.exam_enter_dt || ""}
          icon="calendar-clock"
          editable={editing}
          field="exam_enter_dt"
          isDate
        />
        <Field
          label="시험 시작 일시"
          value={exam.exam_start_dt || ""}
          icon="clock-start"
          editable={editing}
          field="exam_start_dt"
          isDate
        />
        <Field
          label="시험 종료 일시"
          value={exam.exam_end_dt || ""}
          icon="clock-end"
          editable={editing}
          field="exam_end_dt"
          isDate
        />
        <Field
          label="시험 시간(분)"
          value={String(exam.exam_time || 0)}
          icon="timer-outline"
          editable={editing}
          onChange={(t) =>
            setExam((p) => (p ? { ...p, exam_time: Number(t) } : p))
          }
        />

        {/* 기타 설정 */}
        <Text style={{ fontWeight: "600", fontSize: 15, color: "#555", marginTop: 16 }}>
          기타 설정
        </Text>
        <Divider style={{ marginBottom: 8 }} />
        <Field
          label="로그인 구분"
          value={exam.exam_login_gb || ""}
          icon="account-key"
          editable={editing}
          onChange={(t) =>
            setExam((p) => (p ? { ...p, exam_login_gb: t } : p))
          }
        />
        <Field
          label="랜덤 여부"
          value={exam.exam_random || ""}
          icon="shuffle-variant"
          editable={editing}
          onChange={(t) =>
            setExam((p) => (p ? { ...p, exam_random: t } : p))
          }
        />
        <Field
          label="인증번호"
          value={exam.exam_auth_no || ""}
          icon="lock-outline"
          editable={editing}
          onChange={(t) =>
            setExam((p) => (p ? { ...p, exam_auth_no: t } : p))
          }
        />
        <Field
          label="이메일 구분"
          value={exam.exam_email_gb || ""}
          icon="email-outline"
          editable={editing}
          onChange={(t) =>
            setExam((p) => (p ? { ...p, exam_email_gb: t } : p))
          }
        />

        {/* 버튼 영역 */}
        <View style={{ marginTop: 20 }}>
          {!editing ? (
            <Button
              mode="contained"
              icon="pencil"
              onPress={() => {
                LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                setEditing(true);
              }}
              style={{
                backgroundColor: "#6C63FF",
                borderRadius: 30,
                paddingVertical: 4,
              }}
              labelStyle={{ fontWeight: "600", fontSize: 15 }}
            >
              수정하기
            </Button>
          ) : (
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                mode="contained"
                icon="content-save-outline"
                onPress={handleSave}
                style={{
                  flex: 1,
                  backgroundColor: "#4CAF50",
                  borderRadius: 30,
                }}
                labelStyle={{ fontWeight: "600" }}
              >
                저장
              </Button>
              <Button
                mode="outlined"
                icon="cancel"
                onPress={() => {
                  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                  setEditing(false);
                }}
                style={{
                  flex: 1,
                  borderRadius: 30,
                  borderColor: "#AAA",
                }}
                labelStyle={{ fontWeight: "600" }}
              >
                취소
              </Button>
            </View>
          )}
        </View>
      </Card>

      {/* ✅ 앱 스타일 하단 모달 DatePicker */}
      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode="datetime"
        onConfirm={handleConfirm}
        onCancel={hidePicker}
        locale="ko_KR"
        confirmTextIOS="확인"
        cancelTextIOS="취소"
        headerTextIOS="날짜/시간 선택"
        is24Hour
      />
    </ScrollView>
  );
}
