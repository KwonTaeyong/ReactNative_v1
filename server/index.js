const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mysql = require("mysql2/promise");

const app = express();
const PORT = 4000;

// ✅ 미들웨어 설정
app.use(cors());
app.use(bodyParser.json());

// ✅ MySQL 연결 풀
const pool = mysql.createPool({
  host: "133.186.155.91", // 전남대 DB
  user: "root",
  password: "Ibst0552997730!",
  database: "CBT-JNU-TEST",
  waitForConnections: true,
  connectionLimit: 10,
});

// ✅ 루트 테스트 엔드포인트
app.get("/", (req, res) => {
  res.send("✅ SIMPREC API Server is running...");
});


// ✅ 시험 목록 조회 (페이지네이션 + 검색)
app.get("/api/exams", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q ? req.query.q.trim() : "";
    const offset = (page - 1) * limit;

    let whereClause = "";
    const params = [];
    if (q) {
      whereClause = `
        WHERE exam_nm LIKE ? 
        OR exam_subject_nm LIKE ? 
        OR exam_enter_dt LIKE ?
      `;
      const keyword = `%${q}%`;
      params.push(keyword, keyword, keyword);
    }

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS totalCount FROM main_exam_tb ${whereClause}`,
      params
    );
    const totalCount = countRows[0].totalCount;

    const [rows] = await pool.query(
      `
      SELECT exam_cd, exam_nm, exam_subject_nm, exam_enter_dt, exam_time
      FROM main_exam_tb
      ${whereClause}
      ORDER BY exam_enter_dt DESC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset]
    );

    res.json({
      data: rows,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (err) {
    console.error("❌ 시험 목록 조회 에러:", err);
    res.status(500).json({ error: "시험 목록 조회 실패" });
  }
});


// ✅ 문제 목록 조회 (페이지네이션 + 검색)
app.get("/api/problems", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q ? `%${req.query.q.trim()}%` : "%%";
    const offset = (page - 1) * limit;

    const [countRows] = await pool.query(
      "SELECT COUNT(*) AS totalCount FROM main_question_tb WHERE question_stem LIKE ?",
      [q]
    );
    const totalCount = countRows[0].totalCount;

    const [rows] = await pool.query(
      `
      SELECT 
        question_cd AS problemCd,
        subject_nm AS subjectName,
        question_level_gb AS level,
        question_stem AS content,
        DATE_FORMAT(question_insert_dt, '%Y-%m-%d') AS createdAt
      FROM main_question_tb
      WHERE question_stem LIKE ?
      ORDER BY question_cd DESC
      LIMIT ? OFFSET ?
      `,
      [q, limit, offset]
    );

    res.json({
      data: rows,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (err) {
    console.error("❌ 문제 목록 조회 에러:", err);
    res.status(500).json({ error: "문제 목록 조회 실패" });
  }
});


// ✅ 대시보드 데이터 조회
app.get("/api/dashboard", async (req, res) => {
  try {
    const [statsRows] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN NOW() BETWEEN exam_start_dt AND exam_end_dt THEN 1 ELSE 0 END) AS ongoing,
        SUM(CASE WHEN exam_end_dt < NOW() THEN 1 ELSE 0 END) AS ended,
        SUM(CASE WHEN exam_start_dt > NOW() THEN 1 ELSE 0 END) AS draft,
        SUM(CASE WHEN WEEK(exam_start_dt) = WEEK(NOW()) THEN 1 ELSE 0 END) AS thisWeek
      FROM main_exam_tb
    `);

    const [upcomingRows] = await pool.query(`
      SELECT exam_nm, DATE_FORMAT(exam_start_dt, '%Y-%m-%d %H:%i:%s') AS exam_start_dt
      FROM main_exam_tb
      WHERE exam_start_dt > NOW()
      ORDER BY exam_start_dt ASC
      LIMIT 3
    `);

    const [monthlyRows] = await pool.query(`
      SELECT MONTH(exam_insert_dt) AS month, COUNT(*) AS count
      FROM main_exam_tb
      WHERE YEAR(exam_insert_dt) = YEAR(NOW())
      GROUP BY MONTH(exam_insert_dt)
    `);

    const monthly = Array(12).fill(0);
    monthlyRows.forEach((r) => (monthly[r.month - 1] = r.count));

    const [subjectRows] = await pool.query(`
      SELECT exam_subject_nm AS name, COUNT(*) AS count
      FROM main_exam_tb
      WHERE exam_subject_nm IS NOT NULL AND exam_subject_nm <> ''
      GROUP BY exam_subject_nm
      ORDER BY count DESC
      LIMIT 5
    `);

    const subjectStats = subjectRows.map((row, i) => ({
      name: row.name,
      count: row.count,
      color: ["#7667FF", "#FF8A65", "#4DB6AC", "#FFD54F", "#64B5F6"][i % 5],
      legendFontColor: "#333",
      legendFontSize: 12,
    }));

    const [attendRows] = await pool.query(`
      SELECT COUNT(*) AS totalStudent, 0 AS attended, 0 AS notAttended
      FROM sub_student_exam_tb
    `);

    const attendStats = attendRows[0];

    res.json({
      stats: statsRows[0],
      upcoming: upcomingRows,
      monthly,
      subjectStats,
      attendStats,
    });
  } catch (err) {
    console.error("❌ 대시보드 조회 실패:", err);
    res.status(500).json({ error: "대시보드 데이터 조회 실패" });
  }
});


// ✅ 서버 실행
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
