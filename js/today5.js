
/* ========================================
   P5｜畫畫生命軌跡
   繪圖、編輯、自動暫存及 PDF 資料整合
======================================== */

const canvas = document.getElementById("lifeCanvas");
const ctx = canvas.getContext("2d");

const userNameInput = document.getElementById("userName");
const currentAgeInput = document.getElementById("currentAge");
const displayTitle = document.getElementById("displayTitle");
const todayText = document.getElementById("todayText");

const pointEditor = document.getElementById("pointEditor");
const eventAgeInput = document.getElementById("eventAge");
const eventTextInput = document.getElementById("eventText");
const deletePointBtn = document.getElementById("deletePointBtn");

const undoBtn = document.getElementById("undoBtn");
const clearBtn = document.getElementById("clearBtn");
const saveBtn = document.getElementById("saveBtn");
const downloadBtn = document.getElementById("downloadBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const importJsonBtn = document.getElementById("importJsonBtn");
const importJsonInput = document.getElementById("importJsonInput");

const statusBox = document.getElementById("trajectorySaveStatus");
const nextBtn = document.getElementById("nextJourneyBtn");

let points = [];
let draggingIndex = null;
let selectedIndex = null;
let dirty = false;
let saveTimer;

/* ========================================
   日期與暫存提示
======================================== */

const today = new Date();

todayText.textContent =
    `日期：${today.getFullYear()} / ${today.getMonth() + 1} / ${today.getDate()}`;

function status(message) {

    if (statusBox) {
        statusBox.textContent = message;
    }

}

/* ========================================
   取得圖表名稱及現在年齡
======================================== */

function getChartTitle() {

    const name = userNameInput.value.trim();

    if (name === "") {
        return "我的生命軌跡圖";
    }

    return `${name}的生命軌跡圖`;

}

function getCurrentAge() {

    const value = currentAgeInput.value.trim();

    if (value === "") {
        return null;
    }

    const age = Number(value);

    if (isNaN(age)) {
        return null;
    }

    return Math.max(0, Math.min(120, age));

}

/* ========================================
   畫布尺寸與座標設定
======================================== */

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    const scale = window.devicePixelRatio || 1;

    canvas.width = rect.width * scale;
    canvas.height = rect.height * scale;

    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    drawChart();

}

function getSize() {

    return {

        w: canvas.getBoundingClientRect().width,
        h: canvas.getBoundingClientRect().height

    };

}

function chartArea() {

    const size = getSize();

    return {

        left: size.w < 500 ? 48 : 80,

        right: size.w -
            (size.w < 500 ? 20 : 60),

        top: 80,

        bottom: size.h - 80

    };

}

/* 年齡座標：0 至 120 歲 */

function ageToX(age) {

    const area = chartArea();

    return area.left +
        (age / 120) *
        (area.right - area.left);

}

function xToAge(x) {

    const area = chartArea();

    const age =
        ((x - area.left) /
        (area.right - area.left)) * 120;

    return Math.max(0, Math.min(120, age));

}

/* 幸福感座標 */

function feelingToY(feeling) {

    const area = chartArea();

    return area.bottom -
        (feeling / 100) *
        (area.bottom - area.top);

}

function yToFeeling(y) {

    const area = chartArea();

    const feeling =
        ((area.bottom - y) /
        (area.bottom - area.top)) * 100;

    return Math.max(0, Math.min(100, feeling));

}

/* ========================================
   選取及編輯生命事件點
======================================== */

function selectPoint(index) {

    selectedIndex = index;

    if (index === null) {

        pointEditor.style.display = "none";

        eventAgeInput.value = "";
        eventTextInput.value = "";

        deletePointBtn.disabled = true;

    } else {

        const p = points[index];

        pointEditor.style.display = "block";

        eventAgeInput.value = p.eventAge ?? "";

        eventTextInput.value = p.eventText || "";

        deletePointBtn.disabled = false;

    }

    drawChart();

}

/* ========================================
   文字自動換行
======================================== */

function drawWrappedText(
    text,
    x,
    y,
    maxWidth,
    lineHeight
) {

    if (!text) return;

    let line = "";

    const lines = [];

    for (let i = 0; i < text.length; i++) {

        const testLine = line + text[i];

        const metrics = ctx.measureText(testLine);

        if (
            metrics.width > maxWidth &&
            line !== ""
        ) {

            lines.push(line);

            line = text[i];

        } else {

            line = testLine;

        }

    }

    lines.push(line);

    lines.forEach((item, index) => {

        ctx.fillText(
            item,
            x,
            y + index * lineHeight
        );

    });

}

/* 生命事件標籤 */

function buildPointLabel(p) {

    const age =
        p.eventAge !== "" &&
        p.eventAge != null
            ? `${p.eventAge}歲`
            : "";

    const text =
        p.eventText
            ? p.eventText.trim()
            : "";

    if (age && text) {
        return `${age}：${text}`;
    }

    if (age) {
        return age;
    }

    if (text) {
        return text;
    }

    return "";

}

/* ========================================
   繪製完整生命軌跡圖
======================================== */

function drawChart() {

    const size = getSize();

    const area = chartArea();

    const currentAge = getCurrentAge();

    displayTitle.textContent = getChartTitle();

    ctx.clearRect(
        0,
        0,
        size.w,
        size.h
    );

    ctx.fillStyle = "#fffdf0";

    ctx.fillRect(
        0,
        0,
        size.w,
        size.h
    );

    drawGrid(area);

    drawAxes(area);

    drawLabels(area, size, currentAge);

    drawNowLine(area, currentAge);

    drawPath(currentAge);

    drawPoints(area);

}

/* ========================================
   格線
======================================== */

function drawGrid(area) {

    ctx.strokeStyle = "rgba(108,88,76,0.12)";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {

        const y =
            area.top +
            i * (area.bottom - area.top) / 5;

        ctx.beginPath();

        ctx.moveTo(area.left, y);
        ctx.lineTo(area.right, y);

        ctx.stroke();

    }

    for (let i = 0; i <= 5; i++) {

        const x =
            area.left +
            i * (area.right - area.left) / 5;

        ctx.beginPath();

        ctx.moveTo(x, area.top);
        ctx.lineTo(x, area.bottom);

        ctx.stroke();

    }

}

/* ========================================
   X 軸與 Y 軸
======================================== */

function drawAxes(area) {

    ctx.strokeStyle = "rgba(108,88,76,1)";
    ctx.lineWidth = 3;

    /* X 軸 */

    ctx.beginPath();

    ctx.moveTo(area.left, area.bottom);

    ctx.lineTo(area.right, area.bottom);

    ctx.lineTo(
        area.right - 12,
        area.bottom - 8
    );

    ctx.moveTo(area.right, area.bottom);

    ctx.lineTo(
        area.right - 12,
        area.bottom + 8
    );

    ctx.stroke();

    /* Y 軸 */

    ctx.beginPath();

    ctx.moveTo(area.left, area.bottom);

    ctx.lineTo(area.left, area.top);

    ctx.lineTo(
        area.left - 8,
        area.top + 12
    );

    ctx.moveTo(area.left, area.top);

    ctx.lineTo(
        area.left + 8,
        area.top + 12
    );

    ctx.stroke();

}

/* ========================================
   圖表文字
======================================== */

function drawLabels(area, size, currentAge) {

    ctx.fillStyle = "rgba(108,88,76,1)";

    const smallScreen = size.w < 500;

    /* 圖表標題 */

    ctx.font = smallScreen
        ? "bold 20px Chiron GoRound TC"
        : "bold 26px Chiron GoRound TC";

    ctx.textAlign = "center";

    ctx.fillText(
        getChartTitle(),
        size.w / 2,
        42,
        size.w - 30
    );

    /* 時間軸 */

    ctx.font = smallScreen
        ? "bold 13px Chiron GoRound TC"
        : "bold 18px Chiron GoRound TC";

    ctx.textAlign = "center";

    ctx.fillText(
        "過去",
        area.left + (smallScreen ? 20 : 60),
        area.bottom + 42
    );

    if (currentAge !== null) {

        ctx.fillText(
            "現在",
            ageToX(currentAge),
            area.bottom + 24
        );

    }

    ctx.fillText(
        "未來",
        area.right - (smallScreen ? 35 : 70),
        area.bottom + 42
    );

    ctx.textAlign = "right";

    ctx.fillText(
        "年齡",
        area.right,
        area.bottom + 65
    );

    /* 幸福感高低 */

    ctx.textAlign = "right";

    ctx.fillText(
        "高",
        area.left - 12,
        area.top + 6
    );

    ctx.fillText(
        "低",
        area.left - 12,
        area.bottom + 6
    );

    ctx.save();

    ctx.translate(
        Math.max(12, area.left - 48),
        (area.top + area.bottom) / 2
    );

    ctx.rotate(-Math.PI / 2);

    ctx.textAlign = "center";

    ctx.fillText("幸福感", 0, 0);

    ctx.restore();

}

/* ========================================
   代表現在的虛線
======================================== */

function drawNowLine(area, currentAge) {

    if (currentAge === null) return;

    const nowX = ageToX(currentAge);

    ctx.strokeStyle = "rgba(169,132,103,0.85)";

    ctx.lineWidth = 2;

    ctx.setLineDash([8, 8]);

    ctx.beginPath();

    ctx.moveTo(nowX, area.top);

    ctx.lineTo(nowX, area.bottom);

    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(108,88,76,1)";

    ctx.font = "bold 17px Chiron GoRound TC";

    ctx.textAlign = "center";

    ctx.fillText(
        "現在",
        nowX,
        area.top - 18
    );

}

/* ========================================
   生命軌跡連線
======================================== */

function drawPath(currentAge) {

    const sorted = [...points].sort(
        (a, b) => a.xAge - b.xAge
    );

    if (sorted.length < 2) return;

    ctx.lineWidth = 4;

    ctx.lineCap = "round";

    ctx.lineJoin = "round";

    ctx.strokeStyle = "rgba(108,88,76,0.95)";

    function drawSegment(x1, y1, x2, y2, dashed) {

        ctx.setLineDash(
            dashed ? [12, 10] : []
        );

        ctx.beginPath();

        ctx.moveTo(x1, y1);

        ctx.lineTo(x2, y2);

        ctx.stroke();

    }

    for (let i = 0; i < sorted.length - 1; i++) {

        const p1 = sorted[i];

        const p2 = sorted[i + 1];

        const x1 = ageToX(p1.xAge);

        const y1 = feelingToY(p1.feeling);

        const x2 = ageToX(p2.xAge);

        const y2 = feelingToY(p2.feeling);

        /* 跨越現在：過去實線，未來虛線 */

        if (
            currentAge !== null &&
            p1.xAge < currentAge &&
            p2.xAge > currentAge
        ) {

            const ratio =
                (currentAge - p1.xAge) /
                (p2.xAge - p1.xAge);

            const middleX =
                ageToX(currentAge);

            const middleY =
                y1 + (y2 - y1) * ratio;

            drawSegment(
                x1, y1,
                middleX, middleY,
                false
            );

            drawSegment(
                middleX, middleY,
                x2, y2,
                true
            );

        } else {

            const dashed =
                currentAge !== null &&
                p1.xAge >= currentAge &&
                p2.xAge > currentAge;

            drawSegment(
                x1, y1,
                x2, y2,
                dashed
            );

        }

    }

    ctx.setLineDash([]);

}

/* ========================================
   繪製生命事件點
======================================== */

function drawPoints(area) {

    points.forEach((p, index) => {

        const x = ageToX(p.xAge);

        const y = feelingToY(p.feeling);

        ctx.beginPath();

        ctx.fillStyle =
            index === selectedIndex
                ? "#ff8800"
                : "#a98467";

        ctx.arc(
            x,
            y,
            9,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = "#fffdf0";

        ctx.lineWidth = 3;

        ctx.stroke();

        /* 選取中的事件點 */

        if (index === selectedIndex) {

            ctx.strokeStyle =
                "rgba(255,136,0,0.35)";

            ctx.lineWidth = 8;

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                16,
                0,
                Math.PI * 2
            );

            ctx.stroke();

        }

        /* 事件文字 */

        const label = buildPointLabel(p);

        if (label !== "") {

            ctx.fillStyle =
                "rgba(108,88,76,1)";

            ctx.font =
                "13px Chiron GoRound TC";

            ctx.textAlign = "center";

            let textY = y + 24;

            if (y > area.bottom - 60) {

                textY = y - 42;

            }

            drawWrappedText(
                label,
                x,
                textY,
                110,
                16
            );

        }

    });

}

/* ========================================
   滑鼠及觸控座標
======================================== */

function getPointerPosition(e) {

    const rect = canvas.getBoundingClientRect();

    let clientX;
    let clientY;

    if (e.touches && e.touches.length > 0) {

        clientX = e.touches[0].clientX;

        clientY = e.touches[0].clientY;

    } else {

        clientX = e.clientX;

        clientY = e.clientY;

    }

    return {

        x: clientX - rect.left,

        y: clientY - rect.top

    };

}

/* 尋找被點擊的生命事件 */

function findPoint(pos) {

    for (let i = points.length - 1; i >= 0; i--) {

        const x = ageToX(points[i].xAge);

        const y = feelingToY(points[i].feeling);

        const dist = Math.hypot(
            pos.x - x,
            pos.y - y
        );

        if (dist < 16) {

            return i;

        }

    }

    return null;

}

/* 新增生命事件 */

function addPoint(pos) {

    const area = chartArea();

    if (
        pos.x < area.left ||
        pos.x > area.right ||
        pos.y < area.top ||
        pos.y > area.bottom
    ) {

        return;

    }

    points.push({

        xAge: xToAge(pos.x),

        feeling: yToFeeling(pos.y),

        eventAge: "",

        eventText: ""

    });

    selectPoint(points.length - 1);

    scheduleSave();

}

/* ========================================
   電腦版滑鼠操作
======================================== */

canvas.addEventListener(
    "mousedown",
    function (e) {

        if (e.button !== 0) return;

        const pos = getPointerPosition(e);

        const index = findPoint(pos);

        if (index !== null) {

            selectPoint(index);

            draggingIndex = index;

        } else {

            const count = points.length;

            addPoint(pos);

            draggingIndex =
                points.length > count
                    ? selectedIndex
                    : null;

        }

    }
);

canvas.addEventListener(
    "mousemove",
    function (e) {

        if (draggingIndex === null) return;

        const pos = getPointerPosition(e);

        const area = chartArea();

        const x = Math.max(
            area.left,
            Math.min(area.right, pos.x)
        );

        const y = Math.max(
            area.top,
            Math.min(area.bottom, pos.y)
        );

        points[draggingIndex].xAge =
            xToAge(x);

        points[draggingIndex].feeling =
            yToFeeling(y);

        dirty = true;

        drawChart();

    }
);

window.addEventListener(
    "mouseup",
    function () {

        const moved =
            draggingIndex !== null;

        draggingIndex = null;

        if (moved) {

            drawChart();

            scheduleSave();

        }

    }
);

/* ========================================
   手機及平板觸控操作
======================================== */

canvas.addEventListener(
    "touchstart",
    function (e) {

        e.preventDefault();

        const pos = getPointerPosition(e);

        const index = findPoint(pos);

        if (index !== null) {

            selectPoint(index);

            draggingIndex = index;

        } else {

            const count = points.length;

            addPoint(pos);

            draggingIndex =
                points.length > count
                    ? selectedIndex
                    : null;

        }

    },
    { passive: false }
);

canvas.addEventListener(
    "touchmove",
    function (e) {

        e.preventDefault();

        if (draggingIndex === null) return;

        const pos = getPointerPosition(e);

        const area = chartArea();

        const x = Math.max(
            area.left,
            Math.min(area.right, pos.x)
        );

        const y = Math.max(
            area.top,
            Math.min(area.bottom, pos.y)
        );

        points[draggingIndex].xAge =
            xToAge(x);

        points[draggingIndex].feeling =
            yToFeeling(y);

        dirty = true;

        drawChart();

    },
    { passive: false }
);

canvas.addEventListener(
    "touchend",
    function () {

        const moved =
            draggingIndex !== null;

        draggingIndex = null;

        drawChart();

        if (moved) {

            scheduleSave();

        }

    }
);

canvas.addEventListener(
    "touchcancel",
    function () {

        if (draggingIndex !== null) {

            draggingIndex = null;

            scheduleSave();

        }

    }
);

/* ========================================
   編輯事件內容
======================================== */

eventAgeInput.addEventListener(
    "input",
    function () {

        if (selectedIndex === null) return;

        points[selectedIndex].eventAge =
            eventAgeInput.value;

        drawChart();

        scheduleSave();

    }
);

eventTextInput.addEventListener(
    "input",
    function () {

        if (selectedIndex === null) return;

        points[selectedIndex].eventText =
            eventTextInput.value;

        drawChart();

        scheduleSave();

    }
);

/* ========================================
   移除事件點
======================================== */

deletePointBtn.addEventListener(
    "click",
    function () {

        if (selectedIndex === null) return;

        points.splice(selectedIndex, 1);

        draggingIndex = null;

        selectPoint(null);

        scheduleSave();

    }
);

/* ========================================
   復原上一個點
======================================== */

undoBtn.addEventListener(
    "click",
    function () {

        points.pop();

        draggingIndex = null;

        selectPoint(null);

        drawChart();

        scheduleSave();

    }
);

/* ========================================
   清除重畫及暫存紀錄
======================================== */

clearBtn.addEventListener(
    "click",
    function () {

        if (
            !confirm(
                "確定清除生命軌跡及本頁暫存紀錄？"
            )
        ) {

            return;

        }

        clearTimeout(saveTimer);

        dirty = false;

        points = [];

        draggingIndex = null;

        userNameInput.value = "";

        currentAgeInput.value = "";

        selectPoint(null);

        try {

            localStorage.removeItem(
                "lifeTrajectoryData"
            );

            if (
                !window.LifeStorage ||
                !LifeStorage.clearPage("p5")
            ) {

                throw new Error("clear failed");

            }

            status("已清除本頁紀錄");

        } catch (error) {

            status(
                "清除暫存失敗，請檢查瀏覽器設定。"
            );

        }

    }
);

/* ========================================
   建立可編輯資料
======================================== */

function makeEditableData() {

    return {

        version: "1.0",

        type: "lifeTrajectoryEditableFile",

        userName: userNameInput.value,

        currentAge: currentAgeInput.value,

        points: points,

        savedAt: new Date().toISOString()

    };

}

/* ========================================
   全站共用資料暫存

   P9 未來可透過：
   LifeStorage.load("p5")
   取得本頁完整資料
======================================== */

function saveJourney(markComplete = false) {

    clearTimeout(saveTimer);

    try {

        if (!window.LifeStorage) {

            throw new Error("storage missing");

        }

        const previousSelection = selectedIndex;

        let imageData;

        try {

            /* 移除選取中的橘色標記 */

            selectedIndex = null;

            drawChart();

            /* 壓縮圖片尺寸，減少儲存空間 */

            const output =
                document.createElement("canvas");

            const ratio = Math.min(

                1,

                1600 / canvas.width,

                900 / canvas.height

            );

            output.width = Math.max(
                1,
                Math.round(canvas.width * ratio)
            );

            output.height = Math.max(
                1,
                Math.round(canvas.height * ratio)
            );

            output
                .getContext("2d")
                .drawImage(
                    canvas,
                    0,
                    0,
                    output.width,
                    output.height
                );

            /* 將生命軌跡圖轉成圖像資料 */

            imageData = output.toDataURL(
                "image/jpeg",
                0.85
            );

        } finally {

            selectedIndex = previousSelection;

            drawChart();

        }

        const data = {

            ...makeEditableData(),

            imageData: imageData

        };

        /* 儲存至全站生命樹紀錄 */

        if (!LifeStorage.save("p5", data)) {

            throw new Error("save failed");

        }

        /* 更新探索進度 */

        if (!points.length) {

            if (!LifeStorage.uncomplete("p5")) {

                throw new Error("progress failed");

            }

        } else if (markComplete) {

            if (!LifeStorage.complete("p5")) {

                throw new Error("progress failed");

            }

        }

        dirty = false;

        /* 移除舊版獨立暫存 */

        try {

            localStorage.removeItem(
                "lifeTrajectoryData"
            );

        } catch (_) {}

        status("✓ 已暫存於此瀏覽器");

        return true;

    } catch (error) {

        dirty = true;

        status(
            "暫存未成功，請下載可編輯檔備份。"
        );

        return false;

    }

}

/* ========================================
   自動暫存
======================================== */

function scheduleSave() {

    dirty = true;

    clearTimeout(saveTimer);

    status("正在更新紀錄……");

    saveTimer = setTimeout(

        function () {

            saveJourney();

        },

        500

    );

}

/* 手動暫存 */

saveBtn.addEventListener(
    "click",
    function () {

        saveJourney();

    }
);

/* ========================================
   前往下一站時自動儲存
======================================== */

if (nextBtn) {

    nextBtn.addEventListener(
        "click",
        function (e) {

            e.preventDefault();

            if (
                points.length ||
                dirty ||
                userNameInput.value ||
                currentAgeInput.value
            ) {

                if (
                    !saveJourney(points.length > 0)
                ) {

                    const leaveAnyway = confirm(
                        "暫存未成功，建議先下載可編輯檔備份。是否仍要前往下一站？"
                    );

                    if (!leaveAnyway) {

                        return;

                    }

                    dirty = false;

                }

            }

            location.href = nextBtn.href;

        }
    );

}

/* ========================================
   離開網頁時保留最新紀錄
======================================== */

window.addEventListener(
    "pagehide",
    function () {

        if (dirty) {

            saveJourney();

        }

    }
);

document.addEventListener(
    "visibilitychange",
    function () {

        if (
            document.visibilityState === "hidden" &&
            dirty
        ) {

            saveJourney();

        }

    }
);

window.addEventListener(
    "beforeunload",
    function (e) {

        if (dirty && !saveJourney()) {

            e.preventDefault();

            e.returnValue = "";

        }

    }
);

/* ========================================
   下載生命軌跡圖 PNG
======================================== */

downloadBtn.addEventListener(
    "click",
    function () {

        const previousSelection = selectedIndex;

        selectedIndex = null;

        drawChart();

        const name =
            userNameInput.value.trim() || "我的";

        const date =
            new Date().toISOString().slice(0, 10);

        const link =
            document.createElement("a");

        link.download =
            `${name}的生命軌跡圖_${date}.png`;

        link.href =
            canvas.toDataURL("image/png");

        link.click();

        selectedIndex = previousSelection;

        drawChart();

    }
);

/* ========================================
   下載可編輯 JSON 檔案
======================================== */

exportJsonBtn.addEventListener(
    "click",
    function () {

        const data = makeEditableData();

        const jsonText =
            JSON.stringify(data, null, 2);

        const blob = new Blob(

            [jsonText],

            { type: "application/json" }

        );

        const url = URL.createObjectURL(blob);

        const name =
            userNameInput.value.trim() || "我的";

        const date =
            new Date().toISOString().slice(0, 10);

        const link =
            document.createElement("a");

        link.href = url;

        link.download =
            `${name}的生命軌跡圖_可編輯檔_${date}.json`;

        link.click();

        setTimeout(function () {

            URL.revokeObjectURL(url);

        }, 1000);

    }
);

/* ========================================
   匯入可編輯檔案
======================================== */

importJsonBtn.addEventListener(
    "click",
    function () {

        importJsonInput.click();

    }
);

/* 檢查及整理資料格式 */

function normalizeData(data) {

    if (
        !data ||
        !Array.isArray(data.points)
    ) {

        throw new Error("invalid data");

    }

    const clamp = (v, max, fallback) =>

        Number.isFinite(Number(v))
            ? Math.max(
                0,
                Math.min(max, Number(v))
            )
            : fallback;

    const text = v =>

        typeof v === "string" ||
        typeof v === "number"
            ? String(v)
            : "";

    const normalized =
        data.points.map(p => {

            if (
                !p ||
                typeof p !== "object"
            ) {

                throw new Error("invalid point");

            }

            return {

                xAge: clamp(
                    p.xAge ?? p.age,
                    120,
                    0
                ),

                feeling: clamp(
                    p.feeling,
                    100,
                    50
                ),

                eventAge: text(p.eventAge),

                eventText: text(
                    p.eventText ?? p.event
                )

            };

        });

    return {

        points: normalized,

        userName: text(data.userName),

        currentAge: text(data.currentAge)

    };

}

/* 套用生命軌跡資料 */

function applyData(data) {

    const normalized = normalizeData(data);

    points = normalized.points;

    userNameInput.value =
        normalized.userName;

    currentAgeInput.value =
        normalized.currentAge;

    draggingIndex = null;

    selectPoint(null);

}

/* 讀取使用者匯入的檔案 */

importJsonInput.addEventListener(
    "change",
    function (e) {

        const file = e.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function (event) {

            try {

                const data = JSON.parse(
                    event.target.result
                );

                normalizeData(data);

                if (
                    (
                        points.length ||
                        userNameInput.value ||
                        currentAgeInput.value
                    ) &&
                    !confirm(
                        "匯入將取代目前生命軌跡，確定繼續？"
                    )
                ) {

                    return;

                }

                applyData(data);

                dirty = true;

                if (window.LifeStorage) {

                    LifeStorage.uncomplete("p5");

                }

                if (saveJourney()) {

                    status(
                        "✓ 已匯入並暫存，可繼續編輯"
                    );

                }

            } catch (error) {

                alert(
                    "匯入失敗，請確認檔案格式。"
                );

            } finally {

                importJsonInput.value = "";

            }

        };

        reader.onerror = function () {

            status("無法讀取檔案");

            importJsonInput.value = "";

        };

        reader.readAsText(file);

    }
);

/* ========================================
   基本資料變更時自動更新
======================================== */

currentAgeInput.addEventListener(
    "input",
    function () {

        drawChart();

        scheduleSave();

    }
);

userNameInput.addEventListener(
    "input",
    function () {

        drawChart();

        scheduleSave();

    }
);

/* ========================================
   恢復之前的探索紀錄
======================================== */

function loadData() {

    let legacy = false;

    try {

        /* 優先讀取全站共用暫存 */

        let data = window.LifeStorage
            ? LifeStorage.load("p5")
            : null;

        /* 相容舊版生命軌跡暫存 */

        if (!data) {

            const saved = localStorage.getItem(
                "lifeTrajectoryData"
            );

            if (saved) {

                data = JSON.parse(saved);

                legacy = true;

            }

        }

        if (data) {

            applyData(data);

        }

        selectPoint(null);

        resizeCanvas();

        if (legacy) {

            saveJourney();

        } else if (data) {

            status(
                "✓ 已恢復先前的探索紀錄"
            );

        }

    } catch (error) {

        selectPoint(null);

        resizeCanvas();

        status(
            "無法讀取先前紀錄，可匯入可編輯檔。"
        );

    }

}

/* ========================================
   視窗大小調整
======================================== */

window.addEventListener(
    "resize",
    resizeCanvas
);

/* ========================================
   網頁初始化
======================================== */

loadData();

/* 字體載入完成後重新繪製 */

if (document.fonts) {

    document.fonts.ready.then(

        function () {

            drawChart();

        }

    );

}
