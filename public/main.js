// ===== DARK MODE =====
function toggleTheme() {
    const body = document.body;

    if (body.classList.contains("dark")) {
        body.classList.replace("dark", "light");
        localStorage.setItem("theme", "light");
    } else {
        body.classList.replace("light", "dark");
        localStorage.setItem("theme", "dark");
    }
}

// load theme
const savedTheme = localStorage.getItem("theme") || "light";
document.body.classList.add(savedTheme);


// ===== THÊM =====
document.getElementById("addBtn").onclick = async () => {
    const name = document.getElementById("name").value.trim();
    const dob = document.getElementById("dob").value;

    if (!name || !dob) {
        alert(" Nhập đầy đủ!");
        return;
    }

    try {
        const res = await fetch("/api/birthdays", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, dob })
        });

        if (!res.ok) throw new Error();

        document.getElementById("name").value = "";
        document.getElementById("dob").value = "";

        await load();

    } catch (err) {
        console.error("POST lỗi:", err);
        alert(" Lỗi server!");
    }
};


// ===== XÓA =====
async function deleteBirthday(id, btn) {

    if (id === undefined) {
        alert(" ID lỗi!");
        return;
    }

    if (!confirm("Bạn có chắc muốn xóa không?")) return;

    const card = btn.closest(".card");
    if (card) card.classList.add("fade-out");

    setTimeout(async () => {
        try {
            const res = await fetch("/api/birthdays/" + id, {
                method: "DELETE"
            });

            if (!res.ok) throw new Error();

            await load();

        } catch (err) {
            console.error("DELETE lỗi:", err);
            alert(" Không xóa được!");
        }
    }, 300);
}


// ===== LOAD =====
let shownToday = false;

async function load() {
    const list = document.getElementById("list");

    list.innerHTML = `<p style="text-align:center">⏳ Đang tải...</p>`;

    try {
        const res = await fetch("/api/birthdays");
        const data = await res.json();

        console.log(" DATA:", data); //  debug cực quan trọng

        list.innerHTML = "";

        if (!Array.isArray(data) || data.length === 0) {
            list.innerHTML = `<p style="text-align:center"> Chưa có dữ liệu</p>`;
            return;
        }

        data.forEach(x => {

            if (x.id === undefined) {
                console.error(" Thiếu ID:", x);
                return;
            }

            const div = document.createElement("div");
            div.className = "card";

            // fallback nếu age lỗi
            const age = (x.age !== undefined && x.age !== null) ? x.age : "?";
            const days = (x.daysLeft !== undefined) ? x.daysLeft : "?";

            // highlight
            if (days === 0) {
                div.classList.add("today");

                if (!shownToday) {
                    showBirthdayEffect(x.name);
                    shownToday = true;
                }

            } else if (days <= 7) {
                div.classList.add("soon");
            }

            div.innerHTML = `
                <h3> ${x.name}</h3>
                <p> ${age} tuổi</p>
                <p> Còn <b>${days}</b> ngày</p>

                ${days === 0 
                    ? "<p style='color:red'>🎉 Hôm nay sinh nhật!</p>" 
                    : ""}

                <button class="delete-btn" onclick="deleteBirthday(${x.id}, this)">
                    🗑 Xóa
                </button>
            `;

            list.appendChild(div);
        });

    } catch (err) {
        console.error("LOAD lỗi:", err);
        list.innerHTML = `<p style="color:red;text-align:center">❌ Không tải được dữ liệu</p>`;
    }
}


// ===== HIỆU ỨNG =====
function showBirthdayEffect(name) {
    setTimeout(() => {
        alert(` Hôm nay là sinh nhật của ${name}!`);
    }, 300);
}


// ===== START =====
load();