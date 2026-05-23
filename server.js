const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const FILE = path.join(__dirname, "data.json");
const USER_FILE = path.join(__dirname, "users.json");

// ===== LOAD FILE =====
let birthdays = [];
let currentId = 1;

if (fs.existsSync(FILE)) {
    try {
        console.log("Đang load data.json...");

        const raw = fs.readFileSync(FILE, "utf-8");
        const data = raw ? JSON.parse(raw) : [];

        birthdays = data;

        currentId = data.length
            ? Math.max(...data.map(x => x.id || 0)) + 1
            : 1;

        console.log("DATA LOAD:", birthdays);

    } catch (err) {
        console.log("Lỗi đọc file JSON:", err.message);
        birthdays = [];
    }
} else {
    console.log("Chưa có data.json → tạo mới...");
    fs.writeFileSync(FILE, "[]");
}

// ===== SAVE FILE =====
function save() {
    try {
        fs.writeFileSync(FILE, JSON.stringify(birthdays, null, 2));
    } catch (err) {
        console.log("Lỗi ghi file:", err.message);
    }
}

// ===== USER =====
function readUsers() {
    if (!fs.existsSync(USER_FILE)) {
        fs.writeFileSync(USER_FILE, "[]");
    }

    return JSON.parse(fs.readFileSync(USER_FILE, "utf-8"));
}

function saveUsers(users) {
    fs.writeFileSync(USER_FILE, JSON.stringify(users, null, 2));
}

// ===== DATE =====
function parseDate(dob) {
    if (!dob || !dob.includes("-")) return null;

    const [y, m, d] = dob.split("-").map(Number);
    if (!y || !m || !d) return null;

    return new Date(y, m - 1, d);
}

// ===== TÍNH TUỔI =====
function getAge(dob) {
    const birth = parseDate(dob);
    if (!birth) return "?";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let age = today.getFullYear() - birth.getFullYear();

    if (
        today.getMonth() < birth.getMonth() ||
        (today.getMonth() === birth.getMonth() &&
         today.getDate() < birth.getDate())
    ) {
        age--;
    }

    return age;
}

// ===== NGÀY CÒN LẠI =====
function daysLeft(dob) {
    const birth = parseDate(dob);
    if (!birth) return "?";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let next = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());

    if (next < today) next.setFullYear(today.getFullYear() + 1);

    return Math.ceil((next - today) / (1000 * 60 * 60 * 24));
}

// ===== API SINH NHẬT =====
app.get("/api/birthdays", (req, res) => {
    const result = birthdays.map(b => ({
        id: b.id,
        name: b.name,
        dob: b.dob,
        age: getAge(b.dob),
        daysLeft: daysLeft(b.dob)
    }));

    result.sort((a, b) => a.daysLeft - b.daysLeft);

    res.json(result);
});

app.post("/api/birthdays", (req, res) => {
    const { name, dob } = req.body;

    if (!name || !dob) {
        return res.status(400).json({ error: "Thiếu dữ liệu" });
    }

    birthdays.push({
        id: currentId++,
        name,
        dob
    });

    save();

    res.json({ ok: true });
});

app.delete("/api/birthdays/:id", (req, res) => {
    const id = parseInt(req.params.id);

    birthdays = birthdays.filter(b => b.id !== id);

    save();

    res.json({ ok: true });
});

// ===== ĐĂNG KÝ =====
app.post("/register", (req, res) => {
    const { username, password } = req.body;

    const users = readUsers();

    const check = users.find(u => u.username === username);

    if (check) {
        return res.json({
            success: false,
            message: "Tài khoản đã tồn tại"
        });
    }

    users.push({ username, password });

    saveUsers(users);

    res.json({
        success: true,
        message: "Đăng ký thành công"
    });
});

// ===== ĐĂNG NHẬP =====
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    const users = readUsers();

    const user = users.find(
        u => u.username === username && u.password === password
    );

    if (!user) {
        return res.json({
            success: false,
            message: "Sai tài khoản hoặc mật khẩu"
        });
    }

    res.json({
        success: true,
        message: "Đăng nhập thành công"
    });
});

// ===== START =====
app.listen(PORT, () => {
    console.log("http://localhost:3000");
});