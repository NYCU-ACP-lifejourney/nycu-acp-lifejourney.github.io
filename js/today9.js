/* ========================================
   P9｜望望生命大樹

   五大生命探索紀錄整合
   PDF 手冊產生
   PDF 下載與分享
   SurveyCake 外部問卷
   個人資料管理
======================================== */

(function () {

    "use strict";

    /* ========================================
       一、SurveyCake 問卷網址

       完成問卷後，將網址貼入雙引號
    ======================================== */

    const SURVEYCAKE_URL = "https://www.surveycake.com/s/Qyqo6";
    /* ========================================
       二、基本設定
    ======================================== */

    const HERO_IMAGE = "images/final.png";

    const ORDER = [
        "p3",
        "p5",
        "p6",
        "p4",
        "p7"
    ];

    const TITLES = {

        p3: "我的生命樹",

        p5: "我的生命軌跡",

        p6: "我的生命反思",

        p4: "我的重要關係",

        p7: "我的未來心願"

    };

    const FUTURE_TOPICS = [

        ["medical", "生活與醫療價值"],

        ["finance", "財務與文件準備"],

        ["oldPlace", "未來照顧地點"],

        ["lastPlace", "生命最後的所在"],

        ["funeral", "告別與身後安排"],

        ["words", "想留下的話"]

    ];

    const RELATIONSHIP_TOPICS = [

        ["zone1", "生命中重要的人"],

        ["zone2", "生病或遇到困難時的陪伴"],

        ["zone3", "醫療討論與意願表達"],

        ["farewell", "告別式與身後事宜"]

    ];

    const DISCLAIMER =
        "本手冊僅供個人生命探索及醫療溝通參考，" +
        "不等同正式預立醫療照護諮商、預立醫療決定" +
        "或其他具有法律效力之文件。";

    let allData = {};

    let pdfBlob = null;

    let pdfUrl = null;

    let pdfFilename = "";

    let isGenerating = false;

    let storageReady = false;

    let recordRevision = 0;

    let currentReviewButton = null;

    let reviewUrls = [];

    let imageWarnings = [];

    const $ = id =>
        document.getElementById(id);

    /* ========================================
       三、通用工具
    ======================================== */

    function cleanText(value) {

        if (typeof value === "string") {

            return value.trim();

        }

        if (

            typeof value === "number" &&

            Number.isFinite(value)

        ) {

            return String(value);

        }

        return "";

    }

    function textList(values) {

        const items = Array.isArray(values)

            ? values

            : [values];

        return [

            ...new Set(

                items.map(item => {

                    if (

                        item &&

                        typeof item === "object"

                    ) {

                        return (

                            cleanText(item.label) ||

                            cleanText(item.name) ||

                            cleanText(item.text) ||

                            cleanText(item.title)

                        );

                    }

                    return cleanText(item);

                }).filter(Boolean)

            )

        ];

    }

    function currentDate() {

        return new Date().toLocaleDateString(

            "zh-TW",

            {

                year: "numeric",

                month: "long",

                day: "numeric"

            }

        );

    }

    function filenameDate() {

        const now = new Date();

        return [

            now.getFullYear(),

            String(
                now.getMonth() + 1
            ).padStart(2, "0"),

            String(
                now.getDate()
            ).padStart(2, "0")

        ].join("");

    }

    function showStatus(

        message,

        isError = false

    ) {

        $("pdfStatus").textContent = message;

        $("pdfStatus").classList.toggle(

            "is-error",

            isError

        );

    }

    function getContent(page) {

        return allData[page]?.content || null;

    }

    /* ========================================
       四、讀取 LifeStorage
    ======================================== */

    function loadAllData() {

        storageReady = false;

        if (!window.LifeStorage) {

            allData = {};

            showStatus(

                "目前無法讀取個人探索紀錄。",

                true

            );

            return false;

        }

        try {

            allData = LifeStorage.getAll() || {};

            storageReady = true;

            return true;

        } catch (error) {

            console.error(error);

            allData = {};

            showStatus(

                "個人探索紀錄讀取失敗。",

                true

            );

            return false;

        }

    }

    /* ========================================
       五、資料區塊格式
    ======================================== */

    function textBlock(title, text) {

        return {

            type: "text",

            title: cleanText(title),

            text: cleanText(text)

        };

    }

    function imageBlock(title, source, format) {

        return {

            type: "image",

            title,

            source,

            format

        };

    }

    function listBlock(title, items) {

        return textBlock(

            title,

            textList(items)

                .map(item => "・" + item)

                .join("\n")

        );

    }

    /* ========================================
       六、P3 我的生命樹

       僅讀取實際存在的測驗結果
       不要求使用者再次填寫
    ======================================== */

    function buildTreeChapter() {

        const data = getContent("p3");

        if (!data) return [];

        const result =

            cleanText(data.treeResult) ||

            cleanText(data.treeType) ||

            cleanText(data.resultText) ||

            cleanText(data.result?.title) ||

            cleanText(data.result);

        if (!result) return [];

        return [

            textBlock(

                "我的生命樹測驗結果",

                result

            )

        ];

    }

    /* ========================================
       七、P5 我的生命軌跡
    ======================================== */

    function buildTrajectoryChapter() {

        const data = getContent("p5");

        if (!data) return [];

        const blocks = [];

        const points = Array.isArray(data.points)

            ? data.points

            : [];

        const age = cleanText(data.currentAge);

        if (age) {

            blocks.push(

                textBlock(

                    "繪製生命軌跡時的年齡",

                    age + " 歲"

                )

            );

        }

        /* 原始生命軌跡圖片 */

        if (

            typeof data.imageData === "string" &&

            /^data:image\/(png|jpeg|jpg|webp);base64,/i

                .test(data.imageData)

        ) {

            blocks.push(

                imageBlock(

                    "我的生命軌跡圖",

                    data.imageData,

                    "raster"

                )

            );

        }

        /* 生命事件 */

        const events = points.map((point, index) => {

            if (!point || typeof point !== "object") {

                return "";

            }

            const eventAge =

                cleanText(point.eventAge) ||

                cleanText(point.xAge);

            const event =

                cleanText(point.eventText);

            const feeling =

                cleanText(point.feeling);

            if (!eventAge && !event && !feeling) {

                return "";

            }

            const lines = [

                eventAge

                    ? `年齡：${eventAge} 歲`

                    : `生命節點 ${index + 1}`

            ];

            if (event) {

                lines.push(

                    "生命事件：" + event

                );

            }

            if (feeling) {

                lines.push(

                    "生命感受：" + feeling

                );

            }

            return lines.join("\n");

        }).filter(Boolean);

        if (events.length) {

            blocks.push(

                textBlock(

                    "生命中的重要事件與感受",

                    events.join("\n\n")

                )

            );

        }

        return blocks;

    }

    /* ========================================
       八、P6 我的生命反思

       不匯出故事公開同意狀態
    ======================================== */

    function buildStoryChapter() {

        const data = getContent("p6");

        if (!data) return [];

        const blocks = [];

        const nickname = cleanText(data.nickname);

        const reason = textList(data.reason).join("、");

        const reflection = cleanText(data.reflection);

        if (nickname) {

            blocks.push(

                textBlock(

                    "我的故事署名",

                    nickname

                )

            );

        }

        if (reason) {

            blocks.push(

                textBlock(

                    "我想分享的原因與想法",

                    reason

                )

            );

        }

        if (reflection) {

            blocks.push(

                textBlock(

                    "我的生命故事與反思",

                    reflection

                )

            );

        }

        return blocks;

    }

    /* ========================================
       九、P4 我的重要關係
    ======================================== */

    function resolveRelationshipItems(

        items,

        customCards

    ) {

        const lookup = new Map();

        if (Array.isArray(customCards)) {

            customCards.forEach(card => {

                if (!card || typeof card !== "object") {

                    return;

                }

                const id = cleanText(card.id);

                const label =

                    cleanText(card.label) ||

                    cleanText(card.name) ||

                    cleanText(card.text);

                if (id && label) {

                    lookup.set(id, label);

                }

            });

        }

        if (!Array.isArray(items)) {

            return textList(items);

        }

        return items.map(item => {

            if (

                item &&

                typeof item === "object"

            ) {

                return (

                    cleanText(item.label) ||

                    cleanText(item.name) ||

                    cleanText(item.text) ||

                    lookup.get(cleanText(item.id)) ||

                    ""

                );

            }

            const value = cleanText(item);

            return lookup.get(value) || value;

        }).filter(Boolean);

    }

    function buildRelationshipChapter() {

        const data = getContent("p4");

        if (!data) return [];

        const blocks = [];

        /* 原始同心圓關係圖 */

        if (

            typeof data.diagramSvg === "string" &&

            data.diagramSvg.trim().startsWith("<svg")

        ) {

            blocks.push(

                imageBlock(

                    "我的重要關係圖",

                    data.diagramSvg,

                    "svg"

                )

            );

        }

        /* 優先讀取 P4 已整理的完整結果 */

        const result = cleanText(data.resultText);

        if (result) {

            blocks.push(

                textBlock(

                    "我的重要關係與想法",

                    result

                )

            );

            return blocks;

        }

        /* 備用資料格式 */

        if (data.version === "3.0") {

            RELATIONSHIP_TOPICS.forEach(

                ([key, title]) => {

                    const items = resolveRelationshipItems(

                        data.zones?.[key],

                        data.customCards

                    );

                    if (items.length) {

                        blocks.push(

                            listBlock(title, items)

                        );

                    }

                }

            );

        } else {

            /* 舊版關係分類不直接套用新版題意 */

            Object.entries(data.zones || {})

                .forEach(([key, values]) => {

                    const items = resolveRelationshipItems(

                        values,

                        data.customCards

                    );

                    if (items.length) {

                        blocks.push(

                            listBlock(

                                "既有關係紀錄：" + key,

                                items

                            )

                        );

                    }

                });

        }

        const farewellNote =

            cleanText(data.farewellNote);

        if (farewellNote) {

            blocks.push(

                textBlock(

                    "告別與身後安排的補充想法",

                    farewellNote

                )

            );

        }

        return blocks;

    }

    /* ========================================
       十、P7 我的未來心願
    ======================================== */

    function buildFutureChapter() {

        const data = getContent("p7");

        if (!data) return [];

        const blocks = [];

        const responses = data.responses || {};

        FUTURE_TOPICS.forEach(([key, title]) => {

            const response = responses[key];

            if (!response) return;

            const selected =

                textList(response.selected);

            const legacySelected =

                textList(response.legacySelected);

            const note = cleanText(response.note);

            const lines = [];

            selected.forEach(item => {

                lines.push("・" + item);

            });

            if (legacySelected.length) {

                lines.push(

                    "先前留下的選擇：" +

                    legacySelected.join("、")

                );

            }

            if (note) {

                if (lines.length) {

                    lines.push("");

                }

                lines.push(

                    "我的想法：" + note

                );

            }

            if (lines.length) {

                blocks.push(

                    textBlock(

                        title,

                        lines.join("\n")

                    )

                );

            }

        });

        return blocks;

    }

    /* ========================================
       十一、整合五大章節

       不包含 P2 醫療衛教頁面
    ======================================== */

    function buildChapter(page) {

        let blocks = [];

        switch (page) {

            case "p3":

                blocks = buildTreeChapter();

                break;

            case "p5":

                blocks = buildTrajectoryChapter();

                break;

            case "p6":

                blocks = buildStoryChapter();

                break;

            case "p4":

                blocks = buildRelationshipChapter();

                break;

            case "p7":

                blocks = buildFutureChapter();

                break;

        }

        return {

            page,

            title: TITLES[page],

            blocks: blocks.filter(block =>

                block.type === "image" ||

                Boolean(block.text)

            )

        };

    }

    function buildAllChapters() {

        return ORDER

            .map(page => buildChapter(page))

            .filter(chapter =>

                chapter.blocks.length > 0

            );

    }

    /* ========================================
       十二、更新成果卡片
    ======================================== */

    function renderJourneyCards() {

        ORDER.forEach(page => {

            const status = $("status-" + page);

            if (!status) return;

            const hasRecord =

                buildChapter(page).blocks.length > 0;

            status.classList.toggle(

                "has-record",

                hasRecord

            );

            status.textContent = hasRecord

                ? "檢視我的紀錄 →"

                : "尚無個人紀錄";

        });

    }

    /* ========================================
       十三、處理原始圖片

       SVG 不直接插入網頁 HTML
    ======================================== */

    function safeImageSource(block) {

        if (block.format === "raster") {

            if (

                typeof block.source === "string" &&

                /^data:image\/(png|jpeg|jpg|webp);base64,/i

                    .test(block.source)

            ) {

                return {

                    url: block.source,

                    temporary: false

                };

            }

            throw new Error("Unsupported image");

        }

        if (block.format === "svg") {

            const parser = new DOMParser();

            const doc = parser.parseFromString(

                block.source,

                "image/svg+xml"

            );

            const svg = doc.documentElement;

            if (

                svg.localName !== "svg" ||

                doc.querySelector("parsererror")

            ) {

                throw new Error("Invalid SVG");

            }

            const allowedTags = new Set([

                "svg",

                "g",

                "circle",

                "ellipse",

                "rect",

                "line",

                "polyline",

                "polygon",

                "path",

                "text",

                "tspan",

                "defs",

                "clipPath",

                "linearGradient",

                "radialGradient",

                "stop",

                "title",

                "desc"

            ]);

            Array.from(svg.querySelectorAll("*"))

                .forEach(node => {

                    if (!allowedTags.has(node.localName)) {

                        node.remove();

                    }

                });

            [svg, ...svg.querySelectorAll("*")]

                .forEach(node => {

                    Array.from(node.attributes)

                        .forEach(attribute => {

                            const name =

                                attribute.name.toLowerCase();

                            const value =

                                attribute.value.trim();

                            const unsafe =

                                name.startsWith("on") ||

                                name === "href" ||

                                name === "xlink:href" ||

                                name === "style" ||

                                (

                                    /url\s*\(/i.test(value) &&

                                    !/^url\(\s*#[\w.-]+\s*\)$/i

                                        .test(value)

                                );

                            if (unsafe) {

                                node.removeAttribute(

                                    attribute.name

                                );

                            }

                        });

                });

            svg.setAttribute(

                "xmlns",

                "http://www.w3.org/2000/svg"

            );

            const viewBox = (

                svg.getAttribute("viewBox") || ""

            ).trim()

                .split(/[\s,]+/)

                .map(Number);

            if (

                viewBox.length === 4 &&

                viewBox.every(Number.isFinite) &&

                viewBox[2] > 0 &&

                viewBox[3] > 0

            ) {

                svg.setAttribute(

                    "width",

                    String(viewBox[2])

                );

                svg.setAttribute(

                    "height",

                    String(viewBox[3])

                );

            }

            const xml = new XMLSerializer()

                .serializeToString(svg);

            const blob = new Blob(

                [xml],

                {

                    type: "image/svg+xml;charset=utf-8"

                }

            );

            return {

                url: URL.createObjectURL(blob),

                temporary: true

            };

        }

        throw new Error("Unknown image format");

    }

    /* ========================================
       十四、個人紀錄檢視視窗
    ======================================== */

    function releaseReviewUrls() {

        reviewUrls.forEach(url => {

            URL.revokeObjectURL(url);

        });

        reviewUrls = [];

    }

    function openReview(page, button) {

        if (!loadAllData()) return;

        const chapter = buildChapter(page);

        const dialog = $("reviewDialog");

        const content = $("reviewDialogContent");

        currentReviewButton = button;

        releaseReviewUrls();

        content.replaceChildren();

        $("reviewDialogTitle").textContent =

            chapter.title;

        $("editReviewLink").href =

            page + ".html";

        if (!chapter.blocks.length) {

            const empty = document.createElement("p");

            empty.className = "empty-review";

            empty.textContent =

                "目前沒有可顯示的個人探索紀錄。";

            content.appendChild(empty);

        }

        chapter.blocks.forEach(block => {

            const section = document.createElement(

                "section"

            );

            section.className = "review-block";

            const title = document.createElement("h3");

            title.textContent = block.title;

            section.appendChild(title);

            if (block.type === "text") {

                const paragraph =

                    document.createElement("p");

                paragraph.textContent = block.text;

                section.appendChild(paragraph);

            }

            if (block.type === "image") {

                try {

                    const source = safeImageSource(block);

                    if (source.temporary) {

                        reviewUrls.push(source.url);

                    }

                    const img =

                        document.createElement("img");

                    img.className = "review-image";

                    img.src = source.url;

                    img.alt = block.title;

                    img.addEventListener(

                        "error",

                        () => {

                            const message =

                                document.createElement("p");

                            message.textContent =

                                "目前無法顯示圖像，請返回原網頁檢視。";

                            img.replaceWith(message);

                        }

                    );

                    section.appendChild(img);

                } catch (error) {

                    const message =

                        document.createElement("p");

                    message.textContent =

                        "目前無法讀取圖像。";

                    section.appendChild(message);

                }

            }

            content.appendChild(section);

        });

        if (

            typeof dialog.showModal === "function"

        ) {

            if (!dialog.open) {

                dialog.showModal();

            }

            dialog.scrollTop = 0;

        } else {

            window.location.href =

                page + ".html";

        }

    }

    function closeReview() {

        const dialog = $("reviewDialog");

        if (dialog.open) {

            dialog.close();

        }

    }

    /* ========================================
       十五、PDF 狀態
    ======================================== */

    function releasePdf() {

        if (pdfUrl) {

            URL.revokeObjectURL(pdfUrl);

        }

        pdfBlob = null;

        pdfUrl = null;

        pdfFilename = "";

    }

    function updatePdfButtons() {

        const ready = Boolean(pdfBlob);

        $("generatePdfBtn").disabled =

            isGenerating || !storageReady;

        $("downloadPdfBtn").disabled =

            !ready || isGenerating;

        $("sharePdfBtn").disabled =

            !ready || isGenerating;

        $("clearAllBtn").disabled =

            isGenerating || !storageReady;

    }

    function invalidatePdf() {

        recordRevision++;

        releasePdf();

        updatePdfButtons();

    }

    /* ========================================
       十六、圖片讀取
    ======================================== */

    function loadImage(src, timeout = 10000) {

        return new Promise((resolve, reject) => {

            const image = new Image();

            const timer = setTimeout(() => {

                image.onload = null;

                image.onerror = null;

                reject(

                    new Error("Image timeout")

                );

            }, timeout);

            image.onload = () => {

                clearTimeout(timer);

                resolve(image);

            };

            image.onerror = () => {

                clearTimeout(timer);

                reject(

                    new Error("Image loading failed")

                );

            };

            image.src = src;

        });

    }

    /* ========================================
       十七、PDF A4 基本設定

       使用 Canvas 支援繁體中文
       每一頁獨立繪製
    ======================================== */

    const PDF_WIDTH = 1240;

    const PDF_HEIGHT = 1754;

    const PDF_MARGIN = 90;

    const PDF_BOTTOM = 1620;

    const PDF_CONTENT_WIDTH =

        PDF_WIDTH - PDF_MARGIN * 2;

    const COLORS = {

        paper: "#fffdf7",

        text: "#6c584c",

        heading: "#53613f",

        green: "#87986a",

        muted: "#887768",

        line: "#ded5c3"

    };

    const FONT =

        '"Chiron GoRound TC", ' +

        '"Noto Sans TC", ' +

        '"Microsoft JhengHei", ' +

        '"PingFang TC", sans-serif';

    /* ========================================
       十八、建立 PDF 繪圖工具
    ======================================== */

    function createPdfWriter(doc) {

        const canvas =

            document.createElement("canvas");

        canvas.width = PDF_WIDTH;

        canvas.height = PDF_HEIGHT;

        const ctx = canvas.getContext("2d");

        if (!ctx) {

            throw new Error("Canvas unavailable");

        }

        let pageCount = 0;

        let pageStarted = false;

        let currentChapter = "";

        let y = 0;

        function setFont(size, bold = false) {

            ctx.font =

                `${bold ? 700 : 400} ${size}px ${FONT}`;

        }

        function drawLine(x1, y1, x2, y2) {

            ctx.strokeStyle = COLORS.line;

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(x1, y1);

            ctx.lineTo(x2, y2);

            ctx.stroke();

        }

        function centered(

            text,

            positionY,

            size,

            color,

            bold = false

        ) {

            setFont(size, bold);

            ctx.fillStyle = color;

            ctx.textAlign = "center";

            ctx.fillText(

                text,

                PDF_WIDTH / 2,

                positionY

            );

            ctx.textAlign = "left";

        }

        /* 繁體中文換行 */

        function wrapText(

            text,

            width,

            size,

            bold = false

        ) {

            setFont(size, bold);

            const lines = [];

            String(text || "")

                .split(/\r?\n/)

                .forEach(paragraph => {

                    if (!paragraph) {

                        lines.push("");

                        return;

                    }

                    let line = "";

                    for (const character of Array.from(paragraph)) {

                        const candidate =

                            line + character;

                        if (

                            line &&

                            ctx.measureText(candidate).width > width

                        ) {

                            lines.push(line);

                            line = character;

                        } else {

                            line = candidate;

                        }

                    }

                    lines.push(line);

                });

            return lines;

        }

        /* 將完成頁面加入 PDF */

        function flushPage() {

            if (!pageStarted) return;

            pageCount++;

            drawLine(

                PDF_MARGIN,

                1660,

                PDF_WIDTH - PDF_MARGIN,

                1660

            );

            setFont(20);

            ctx.fillStyle = COLORS.muted;

            ctx.fillText(

                "生命旅程中的決策輔助網",

                PDF_MARGIN,

                1685

            );

            ctx.textAlign = "right";

            ctx.fillText(

                String(pageCount),

                PDF_WIDTH - PDF_MARGIN,

                1685

            );

            ctx.textAlign = "left";

            if (pageCount > 1) {

                doc.addPage("a4", "portrait");

            }

            doc.addImage(

                canvas.toDataURL(

                    "image/jpeg",

                    0.93

                ),

                "JPEG",

                0,

                0,

                210,

                297,

                undefined,

                "FAST"

            );

            pageStarted = false;

        }

        /* 建立新頁 */

        function startPage(chapterTitle = "") {

            flushPage();

            ctx.fillStyle = COLORS.paper;

            ctx.fillRect(

                0,

                0,

                PDF_WIDTH,

                PDF_HEIGHT

            );

            ctx.textAlign = "left";

            ctx.textBaseline = "top";

            pageStarted = true;

            currentChapter = chapterTitle;

            y = PDF_MARGIN;

            if (chapterTitle) {

                setFont(22, true);

                ctx.fillStyle = COLORS.green;

                ctx.fillText(

                    "我的生命大樹",

                    PDF_MARGIN,

                    y

                );

                y += 48;

                const titleLines = wrapText(

                    chapterTitle,

                    PDF_CONTENT_WIDTH,

                    44,

                    true

                );

                setFont(44, true);

                ctx.fillStyle = COLORS.heading;

                titleLines.forEach(line => {

                    ctx.fillText(

                        line,

                        PDF_MARGIN,

                        y

                    );

                    y += 58;

                });

                y += 12;

                drawLine(

                    PDF_MARGIN,

                    y,

                    PDF_WIDTH - PDF_MARGIN,

                    y

                );

                y += 30;

            }

        }

        function ensureSpace(height) {

            if (y + height > PDF_BOTTOM) {

                startPage(currentChapter);

            }

        }

        /* 段落標題 */

        function heading(text) {

            if (!text) return;

            const lines = wrapText(

                text,

                PDF_CONTENT_WIDTH - 24,

                33,

                true

            );

            ensureSpace(

                lines.length * 45 + 75

            );

            ctx.fillStyle = COLORS.green;

            ctx.fillRect(

                PDF_MARGIN,

                y + 4,

                7,

                32

            );

            setFont(33, true);

            ctx.fillStyle = COLORS.heading;

            lines.forEach(line => {

                ctx.fillText(

                    line,

                    PDF_MARGIN + 24,

                    y

                );

                y += 45;

            });

            y += 12;

        }

        /* 段落文字與自動跨頁 */

        function paragraph(text, size = 29) {

            if (!text) return;

            const lineHeight =

                Math.ceil(size * 1.7);

            const lines = wrapText(

                text,

                PDF_CONTENT_WIDTH,

                size

            );

            lines.forEach(line => {

                ensureSpace(lineHeight);

                setFont(size);

                ctx.fillStyle = COLORS.text;

                ctx.fillText(

                    line,

                    PDF_MARGIN,

                    y

                );

                y += lineHeight;

            });

            y += 22;

        }

        /* 圖片維持原始比例 */

        function drawContainedImage(

            image,

            x,

            positionY,

            maxWidth,

            maxHeight

        ) {

            const width =

                image.naturalWidth || image.width;

            const height =

                image.naturalHeight || image.height;

            if (!width || !height) {

                throw new Error(

                    "Invalid image dimensions"

                );

            }

            const scale = Math.min(

                maxWidth / width,

                maxHeight / height

            );

            const drawWidth = width * scale;

            const drawHeight = height * scale;

            ctx.drawImage(

                image,

                x + (maxWidth - drawWidth) / 2,

                positionY,

                drawWidth,

                drawHeight

            );

            return drawHeight;

        }

        /* ========================================
           PDF 封面

           不需要額外輸入姓名
        ======================================== */

        function cover(hero) {

            startPage("");

            ctx.fillStyle = COLORS.green;

            ctx.fillRect(

                PDF_MARGIN,

                110,

                PDF_CONTENT_WIDTH,

                7

            );

            centered(

                "生命旅程中的決策輔助網",

                230,

                29,

                COLORS.muted

            );

            centered(

                "我的生命大樹",

                390,

                76,

                COLORS.heading,

                true

            );

            centered(

                "生命探索與未來心願手冊",

                500,

                36,

                COLORS.text

            );

            if (hero) {

                drawContainedImage(

                    hero,

                    45,

                    680,

                    PDF_WIDTH - 90,

                    450

                );

            }

            centered(

                "屬於我的生命旅程",

                1270,

                34,

                COLORS.heading,

                true

            );

            centered(

                "紀錄日期：" + currentDate(),

                1360,

                26,

                COLORS.muted

            );

        }

        /* ========================================
           PDF 原始圖像
        ======================================== */

        async function imageBlockWriter(block) {

            let source = null;

            try {

                source = safeImageSource(block);

                const img = await loadImage(source.url);

                if (

                    !img.naturalWidth ||

                    !img.naturalHeight

                ) {

                    throw new Error("Invalid image dimensions");

                }

                const maxHeight = 1050;

                const ratio = Math.min(

                    PDF_CONTENT_WIDTH /

                        img.naturalWidth,

                    maxHeight /

                        img.naturalHeight

                );

                const height =

                    img.naturalHeight * ratio;

                const titleHeight =

                    wrapText(

                        block.title,

                        PDF_CONTENT_WIDTH - 24,

                        33,

                        true

                    ).length * 45 + 12;

                ensureSpace(

                    titleHeight + height + 40

                );

                heading(block.title);

                const drawnHeight = drawContainedImage(

                    img,

                    PDF_MARGIN,

                    y,

                    PDF_CONTENT_WIDTH,

                    maxHeight

                );

                y += drawnHeight + 32;

            } catch (error) {

                console.warn(error);

                imageWarnings.push(block.title);

                heading(block.title);

                paragraph(

                    "本次未能匯出此圖像，請返回原探索網頁檢視。",

                    25

                );

            } finally {

                if (source?.temporary) {

                    URL.revokeObjectURL(source.url);

                }

            }

        }

        /* ========================================
           個人生命探索章節
        ======================================== */

        async function chapter(chapterData) {

            startPage(chapterData.title);

            for (const block of chapterData.blocks) {

                if (block.type === "text") {

                    heading(block.title);

                    paragraph(block.text);

                }

                if (block.type === "image") {

                    await imageBlockWriter(block);

                }

            }

        }

        /* ========================================
           手冊使用提醒

           不另外製作冗長結語頁
        ======================================== */

        function finishNote() {

            ensureSpace(380);

            y += 15;

            drawLine(

                PDF_MARGIN,

                y,

                PDF_WIDTH - PDF_MARGIN,

                y

            );

            y += 24;

            heading("手冊使用說明");

            paragraph(DISCLAIMER, 24);

            paragraph(

                "手冊可能包含個人及重要他人的私密資訊，" +

                "請妥善保存，並在分享前確認內容。",

                24

            );

            paragraph(

                "延伸資源：" +

                new URL(

                    "p8.html",

                    window.location.href

                ).href,

                24

            );

        }

        return {

            cover,

            chapter,

            finishNote,

            finish: flushPage,

            dispose() {

                canvas.width = 1;

                canvas.height = 1;

            }

        };

    }

    /* ========================================
       十九、正式產生 PDF

       自動收錄所有已有的個人紀錄
    ======================================== */

    async function generatePdf() {

        if (isGenerating) return;

        if (!window.jspdf?.jsPDF) {

            showStatus(

                "PDF 套件尚未載入，請確認網路連線後重新整理。",

                true

            );

            return;

        }

        if (!loadAllData()) return;

        const chapters = buildAllChapters();

        if (!chapters.length) {

            showStatus(

                "目前沒有可收錄的個人探索紀錄。",

                true

            );

            return;

        }

        invalidatePdf();

        const generationRevision = recordRevision;

        isGenerating = true;

        imageWarnings = [];

        updatePdfButtons();

        $("generatePdfBtn").textContent =

            "正在產生 PDF 手冊……";

        showStatus("");

        let writer = null;

        try {

            /* 等待中文網頁字型 */

            if (document.fonts) {

                try {

                    const sample = chapters

                        .flatMap(chapter =>

                            chapter.blocks

                                .filter(block =>

                                    block.type === "text"

                                )

                                .map(block =>

                                    block.title + block.text

                                )

                        )

                        .join("");

                    const fontCharacters =

                        Array.from(

                            new Set(

                                "我的生命大樹生命探索與未來心願手冊" +

                                sample

                            )

                        ).join("");

                    await Promise.race([

                        Promise.all([

                            document.fonts.load(

                                '400 29px "Chiron GoRound TC"',

                                fontCharacters

                            ),

                            document.fonts.load(

                                '700 44px "Chiron GoRound TC"',

                                fontCharacters

                            )

                        ]),

                        new Promise(resolve =>

                            setTimeout(resolve, 5000)

                        )

                    ]);

                } catch (error) {

                    console.warn(error);

                }

            }

            /* 載入四季大樹封面 */

            let hero = null;

            try {

                hero = await loadImage(HERO_IMAGE);

            } catch (error) {

                imageWarnings.push("生命大樹封面");

            }

            const { jsPDF } = window.jspdf;

            const doc = new jsPDF({

                orientation: "portrait",

                unit: "mm",

                format: "a4",

                compress: true

            });

            doc.setProperties({

                title: "My Life Tree Handbook",

                subject: "Personal Life Exploration"

            });

            writer = createPdfWriter(doc);

            writer.cover(hero);

            /* 逐一匯出五大探索章節 */

            for (const chapter of chapters) {

                if (

                    generationRevision !== recordRevision

                ) {

                    throw new Error("RECORD_CHANGED");

                }

                showStatus(

                    "正在整理：" + chapter.title

                );

                await new Promise(resolve =>

                    setTimeout(resolve, 0)

                );

                await writer.chapter(chapter);

            }

            writer.finishNote();

            writer.finish();

            if (

                generationRevision !== recordRevision

            ) {

                throw new Error("RECORD_CHANGED");

            }

            pdfBlob = doc.output("blob");

            pdfUrl = URL.createObjectURL(pdfBlob);

            pdfFilename =

                "我的生命探索手冊_" +

                filenameDate() +

                ".pdf";

            let message =

                "✓ 您的生命探索手冊已完成！\n" +

                "共 " +

                doc.getNumberOfPages() +

                " 頁，可下載或分享。";

            if (imageWarnings.length) {

                message +=

                    "\n部分圖像未能匯出：" +

                    imageWarnings.join("、");

            }

            showStatus(

                message,

                imageWarnings.length > 0

            );

        } catch (error) {

            console.error(error);

            releasePdf();

            showStatus(

                error.message === "RECORD_CHANGED"

                    ? "探索紀錄已更新，請重新產生 PDF。"

                    : "PDF 產生失敗，請重新嘗試。",

                true

            );

        } finally {

            if (writer) {

                writer.dispose();

            }

            isGenerating = false;

            $("generatePdfBtn").textContent =

                "產生我的 PDF 手冊";

            updatePdfButtons();

        }

    }

    /* ========================================
       二十、下載 PDF
    ======================================== */

    function downloadPdf() {

        if (!pdfBlob || !pdfUrl) return;

        const link = document.createElement("a");

        link.href = pdfUrl;

        link.download = pdfFilename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        showStatus(

            "已啟動 PDF 下載，請確認檔案已保存至您的裝置。"

        );

    }

    /* ========================================
       二十一、分享至 LINE／Email

       使用裝置原生分享功能
    ======================================== */

    async function sharePdf() {

        if (!pdfBlob) {

            showStatus(

                "請先產生您的 PDF 手冊。",

                true

            );

            return;

        }

        if (

            typeof File === "undefined" ||

            typeof navigator.share !== "function" ||

            typeof navigator.canShare !== "function"

        ) {

            showStatus(

                "此裝置不支援直接分享 PDF，" +

                "請先下載後，再透過 LINE 或電子郵件傳送。"

            );

            return;

        }

        try {

            const file = new File(

                [pdfBlob],

                pdfFilename,

                {

                    type: "application/pdf"

                }

            );

            if (

                !navigator.canShare({

                    files: [file]

                })

            ) {

                showStatus(

                    "此瀏覽器不支援檔案分享，請先下載 PDF。"

                );

                return;

            }

            await navigator.share({

                files: [file],

                title: "我的生命探索手冊"

            });

            showStatus(

                "已完成系統分享操作，請確認檔案是否成功送達。"

            );

        } catch (error) {

            if (error.name === "AbortError") {

                showStatus(

                    "已取消分享，您的 PDF 仍可下載。"

                );

                return;

            }

            console.warn(error);

            showStatus(

                "目前無法直接分享，請先下載 PDF 再自行傳送。",

                true

            );

        }

    }

    /* ========================================
       二十二、SurveyCake 問卷連結
    ======================================== */

    function setupSurvey() {

        let surveyUrl = null;

        try {

            const url = new URL(SURVEYCAKE_URL);

            if (url.protocol === "https:") {

                surveyUrl = url.href;

            }

        } catch (error) {

            surveyUrl = null;

        }

        $("surveyBtn").disabled = !surveyUrl;

        $("surveyStatus").textContent =

            surveyUrl

                ? ""

                : "研究回饋問卷尚未開放。";

        $("surveyBtn").addEventListener(

            "click",

            () => {

                if (!surveyUrl) return;

                window.open(

                    surveyUrl,

                    "_blank",

                    "noopener,noreferrer"

                );

            }

        );

    }

    /* ========================================
       二十三、清除個人探索紀錄

       僅清除本網站使用的儲存鍵
    ======================================== */

    function clearAllRecords() {

        if (isGenerating) return;

        const confirmed = window.confirm(

            "確定要清除所有個人探索紀錄嗎？\n\n" +

            "清除後無法復原，請先確認 PDF 已成功保存。"

        );

        if (!confirmed) return;

        if (!window.LifeStorage) {

            $("privacyStatus").textContent =

                "目前無法操作儲存系統。";

            return;

        }

        invalidatePdf();

        closeReview();

        releaseReviewUrls();

        try {

            const success = LifeStorage.clearAll();

            const remaining =

                LifeStorage.getAll() || {};

            if (

                success === false ||

                Object.keys(remaining).length > 0 ||

                localStorage.getItem(

                    "lifeTreeJourney_v1"

                ) !== null

            ) {

                throw new Error("Clear failed");

            }

            /* 已知舊版儲存鍵 */

            const legacyKeys = [

                "lifeTrajectoryData",

                "lifeTreeRelationshipCircleData",

                "futurePreparationFormData"

            ];

            let legacyCleared = true;

            legacyKeys.forEach(key => {

                try {

                    localStorage.removeItem(key);

                    if (localStorage.getItem(key) !== null) {

                        legacyCleared = false;

                    }

                } catch (error) {

                    legacyCleared = false;

                }

            });

            allData = {};

            renderJourneyCards();

            updatePdfButtons();

            showStatus("");

            window.dispatchEvent(

                new Event("lifeTreeUpdated")

            );

            $("privacyStatus").textContent =

                legacyCleared

                    ? "已清除本網站的共用探索紀錄及已知舊版紀錄。"

                    : "共用紀錄已清除，但部分舊版紀錄無法確認是否刪除。";

        } catch (error) {

            console.error(error);

            loadAllData();

            renderJourneyCards();

            $("privacyStatus").textContent =

                "目前無法確認紀錄已完整清除，請檢查瀏覽器設定。";

        }

    }

    /* ========================================
       二十四、重新整理資料
    ======================================== */

    function refreshRecords() {

        invalidatePdf();

        closeReview();

        loadAllData();

        renderJourneyCards();

        updatePdfButtons();

        showStatus(

            storageReady

                ? ""

                : "目前無法讀取個人探索紀錄。",

            !storageReady

        );

    }

    /* ========================================
       二十五、頁面初始化
    ======================================== */

    function initPage() {

        loadAllData();

        renderJourneyCards();

        updatePdfButtons();

        setupSurvey();

        /* 五張成果卡片 */

        document.querySelectorAll(

            "[data-review]"

        ).forEach(button => {

            button.addEventListener(

                "click",

                () => openReview(

                    button.dataset.review,

                    button

                )

            );

        });

        /* 紀錄檢視視窗 */

        $("closeReviewBtn").addEventListener(

            "click",

            closeReview

        );

        $("finishReviewBtn").addEventListener(

            "click",

            closeReview

        );

        $("reviewDialog").addEventListener(

            "close",

            () => {

                releaseReviewUrls();

                $("reviewDialogContent")

                    .replaceChildren();

                if (currentReviewButton) {

                    currentReviewButton.focus({

                        preventScroll: true

                    });

                }

            }

        );

        $("reviewDialog").addEventListener(

            "click",

            event => {

                const dialog = $("reviewDialog");

                if (event.target !== dialog) return;

                const rect =

                    dialog.getBoundingClientRect();

                const outside =

                    event.clientX < rect.left ||

                    event.clientX > rect.right ||

                    event.clientY < rect.top ||

                    event.clientY > rect.bottom;

                if (outside) {

                    closeReview();

                }

            }

        );

        /* PDF 三項功能 */

        $("generatePdfBtn").addEventListener(

            "click",

            generatePdf

        );

        $("downloadPdfBtn").addEventListener(

            "click",

            downloadPdf

        );

        $("sharePdfBtn").addEventListener(

            "click",

            sharePdf

        );

        /* 個人資料管理 */

        $("clearAllBtn").addEventListener(

            "click",

            clearAllRecords

        );

        /* 返回本頁時重新讀取最新紀錄 */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted) {

                    refreshRecords();

                }

            }

        );

        /* 其他分頁更改探索紀錄 */

        window.addEventListener(

            "storage",

            event => {

                if (

                    event.key === "lifeTreeJourney_v1" ||

                    event.key === null

                ) {

                    refreshRecords();

                }

            }

        );

    }

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();