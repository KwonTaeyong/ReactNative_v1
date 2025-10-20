import axios from "axios";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import {
  Button,
  Card,
  Divider,
  Text,
  TextInput,
} from "react-native-paper";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const API_URL = "http://192.168.1.224:4000/api/exams";

export default function AddExamPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [exam, setExam] = useState({
    exam_cd: "",
    exam_nm: "",
    exam_subject_nm: "",
    exam_enter_dt: "",
    exam_start_dt: "",
    exam_end_dt: "",
    exam_time: "",
    exam_login_gb: "",
    exam_random: "",
    exam_auth_no: "",
    exam_email_gb: "",
  });

  const [isPickerVisible, setPickerVisible] = useState(false);
  const [pickerField, setPickerField] = useState<string | null>(null);

  const showPicker = (field: string) => {
    setPickerField(field);
    setPickerVisible(true);
  };
  const hidePicker = () => setPickerVisible(false);

  const handleConfirm = (date: Date) => {
    if (!pickerField) return;
    const formatted = date.toISOString().slice(0, 19).replace("T", " ");
    setExam((prev) => ({ ...prev, [pickerField]: formatted }));
    hidePicker();
  };

  const handleChange = (field: string, value: string) =>
    setExam((prev) => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!exam.exam_cd || !exam.exam_nm) {
      Alert.alert("입력 오류", "시험코드와 시험명은 필수 입력 항목입니다.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(API_URL, exam);
      Alert.alert("등록 완료", "시험이 성공적으로 추가되었습니다.", [
        { text: "확인", onPress: () => router.back() },
      ]);
    } catch (err) {
      console.error("시험 추가 실패:", err);
      Alert.alert("에러", "시험 추가 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const Field = ({
    label,
    icon,
    field,
    keyboardType = "default",
    isDate = false,
  }: {
    label: string;
    icon?: string;
    field: keyof typeof exam;
    keyboardType?: "default" | "numeric";
    isDate?: boolean;
  }) => (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ color: "#666", marginBottom: 4, fontSize: 13 }}>
        {label}
      </Text>
      <TextInput
        mode="outlined"
        value={exam[field]}
        onChangeText={(t) => handleChange(field, t)}
        outlineColor="#DDD"
        activeOutlineColor="#6C63FF"
        keyboardType={keyboardType}
        placeholder={label}
        style={{ backgroundColor: "#FFF" }}
        left={
          icon ? (
            <TextInput.Icon icon={icon} color="#6C63FF" />
          ) : undefined
        }
        right={
          isDate ? (
            <TextInput.Icon
              icon="calendar-month-outline"
              onPress={() => showPicker(field)}
            />
          ) : undefined
        }
        editable={!isDate} // 날짜는 직접입력 불가
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: "#F6F7FB" }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 100,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* 🧾 카드 영역 */}
        <Card
          style={{
            borderRadius: 18,
            paddingVertical: 20,
            paddingHorizontal: 18,
            backgroundColor: "#FFF",
            elevation: 2,
          }}
        >
          {/* ✅ 기본 정보 */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <Icon name="clipboard-list-outline" size={22} color="#6C63FF" />
            <Text
              style={{
                fontWeight: "600",
                color: "#555",
                fontSize: 16,
                marginLeft: 6,
              }}
            >
              기본 정보
            </Text>
          </View>
          <Divider style={{ marginBottom: 8 }} />

          <Field
            label="시험 코드 (예: EM_00199)"
            icon="barcode"
            field="exam_cd"
          />
          <Field label="시험명" icon="file-document-outline" field="exam_nm" />
          <Field label="과목명" icon="book-outline" field="exam_subject_nm" />

          {/* ⏰ 시간 정보 */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 10,
            }}
          >
            <Icon name="clock-outline" size={22} color="#6C63FF" />
            <Text
              style={{
                fontWeight: "600",
                color: "#555",
                fontSize: 16,
                marginLeft: 6,
              }}
            >
              시간 정보
            </Text>
          </View>
          <Divider style={{ marginBottom: 8 }} />
          <Field
            label="입실 일시"
            icon="calendar-clock"
            field="exam_enter_dt"
            isDate
          />
          <Field
            label="시험 시작 일시"
            icon="clock-start"
            field="exam_start_dt"
            isDate
          />
          <Field
            label="시험 종료 일시"
            icon="clock-end"
            field="exam_end_dt"
            isDate
          />
          <Field
            label="시험 시간(분)"
            icon="timer-outline"
            field="exam_time"
            keyboardType="numeric"
          />

          {/* ⚙️ 추가 설정 */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginVertical: 10,
            }}
          >
            <Icon name="cog-outline" size={22} color="#6C63FF" />
            <Text
              style={{
                fontWeight: "600",
                color: "#555",
                fontSize: 16,
                marginLeft: 6,
              }}
            >
              추가 설정
            </Text>
          </View>
          <Divider style={{ marginBottom: 8 }} />
          <Field
            label="로그인 구분 (0/1)"
            icon="account-key"
            field="exam_login_gb"
          />
          <Field
            label="랜덤 여부 (0/1)"
            icon="shuffle-variant"
            field="exam_random"
          />
          <Field label="인증번호" icon="lock-outline" field="exam_auth_no" />
          <Field
            label="이메일 구분 (0/1)"
            icon="email-outline"
            field="exam_email_gb"
          />

          {/* ✅ 저장 버튼 */}
          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            icon="content-save-outline"
            style={{
              marginTop: 20,
              borderRadius: 30,
              backgroundColor: "#6C63FF",
              elevation: 2,
            }}
            contentStyle={{ paddingVertical: 6 }}
            labelStyle={{ fontWeight: "600", fontSize: 15 }}
          >
            시험 등록
          </Button>
        </Card>

        {/* 뒤로가기 */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginTop: 20,
            alignSelf: "center",
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Icon name="arrow-left" size={20} color="#6C63FF" />
          <Text style={{ marginLeft: 6, color: "#6C63FF" }}>뒤로가기</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* 📅 모달형 DateTimePicker */}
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
    </KeyboardAvoidingView>
  );
}
