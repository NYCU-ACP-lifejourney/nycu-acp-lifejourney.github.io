
/* ========================================
   P4｜聊聊重要關係

   四個生命情境
   三層動態 SVG 同心圓
   六大關係分類
   不限制選擇人數
   關係圖縮放與圖片下載
   LifeStorage 共用暫存
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p4";

    const LEGACY_KEY =
        "lifeTreeRelationshipCircleData";

    const SVG_NS =
        "http://www.w3.org/2000/svg";

    /* ========================================
       一、四個探索問題
    ======================================== */

    const questions = [

        {
            key: "zone1",

            topic: "生命中的重要關係",

            short: "重要關係",

            title: "在您的生命中，哪些人對您而言是重要的？",

            description:
                "想想那些陪伴您成長、與您分享生活喜悅，或是在生命中留下重要回憶的人。",

            color: "#f0ead2"
        },

        {
            key: "zone2",

            topic: "陪伴與支持",

            short: "陪伴與支持",

            title:
                "當您生病、遇到困難或需要支持時，您會希望誰陪伴在身旁？",

            description:
                "想想那些您願意傾訴、尋求幫助，或能夠讓您感到安心的人。",

            color: "#dce3c4"
        },

        {
            key: "zone3",

            topic: "醫療討論與託付",

            short: "醫療討論與託付",

            title:
                "當您面對生命末期的醫療選擇時，您希望有哪些人參與討論或協助表達您的意願？",

            description:
                "想想那些了解您的價值觀、生活期待與醫療心願，或是您希望與其共同討論未來醫療選擇的人。此選擇不等同正式指定醫療委任代理人。",

            color: "#acbe91"
        },

        {
            key: "farewell",

            topic: "生命最後的告別",

            short: "最後告別",

            title:
                "當有一天您走完生命旅程，希望由誰協助籌備您的告別式或身後事宜？",

            description:
                "您可以選擇希望參與安排的人，也可以選擇生前自行規劃、不舉辦告別式，或暫時不做決定。",

            color: "#e8d9c1"
        }

    ];

    /* ========================================
       二、六大關係分類
    ======================================== */

    const relationGroups = [

        {
            id: "family",

            title: "家庭與親人",

            icon: "🏡",

            items: [
                "父親",
                "母親",
                "配偶／伴侶",
                "兒子",
                "女兒",
                "哥哥",
                "姊姊",
                "弟弟",
                "妹妹",
                "祖父母",
                "外祖父母",
                "孫子女",
                "其他親屬"
            ]
        },

        {
            id: "friend",

            title: "朋友與知己",

            icon: "🤝",

            items: [
                "朋友",
                "好朋友",
                "知己",
                "鄰居"
            ]
        },

        {
            id: "work",

            title: "學習與工作",

            icon: "📚",

            items: [
                "老師",
                "同學",
                "同事",
                "主管",
                "工作夥伴"
            ]
        },

        {
            id: "community",

            title: "社群與信仰",

            icon: "🌿",

            items: [
                "宗教師",
                "宗教夥伴",
                "社團朋友",
                "志工夥伴"
            ]
        },

        {
            id: "care",

            title: "照顧與專業支持",

            icon: "🩺",

            items: [
                "醫師",
                "護理師",
                "社工師",
                "心理師",
                "照顧者",
                "病友",
                "其他醫療照護人員"
            ]
        },

        {
            id: "other",

            title: "自己與其他重要關係",

            icon: "🐾",

            items: [
                "自己",
                "寵物",
                "其他重要陪伴者"
            ]
        }

    ];

    /* 第四題專屬選項 */

    const farewellChoices = [

        "殯葬專業人員",

        "希望生前自行規劃",

        "交由重要他人自行決定",

        "不希望舉辦告別式",

        "目前還沒有想法"

    ];

    const UNCERTAIN =
        "目前還沒有想法";

    /* ========================================
       三、建立初始資料
    ======================================== */

    function createEmptyState() {

        return {

            version: "3.0",

            type: "relationshipMap",

            customCards: [],

            zones: {

                zone1: [],

                zone2: [],

                zone3: [],

                farewell: []

            },

            farewellNote: "",

            currentQuestion: 0,

            savedAt: null

        };

    }

    let state =
        createEmptyState();

    let currentQuestion = 0;

    let activeCategory = null;

    let pageCompleted = false;

    let dirty = false;

    let saveTimer = null;

    let currentDiagram = null;

    let zoomLevel = 1;

    /* ========================================
       四、頁面初始化
    ======================================== */

    function initPage() {

        const $ = id =>
            document.getElementById(id);

        const questionNumber =
            $("questionNumber");

        const questionSteps =
            $("questionSteps");

        const questionTopic =
            $("questionTopic");

        const questionTitle =
            $("questionTitle");

        const questionDescription =
            $("questionDescription");

        const cardGroups =
            $("cardGroups");

        const customInput =
            $("customInput");

        const addCustomBtn =
            $("addCustomBtn");

        const selectedPeople =
            $("selectedPeople");

        const selectedCount =
            $("selectedCount");

        const emptySelection =
            $("emptySelection");

        const farewellOptions =
            $("farewellOptions");

        const farewellOptionCards =
            $("farewellOptionCards");

        const farewellNoteArea =
            $("farewellNoteArea");

        const farewellNote =
            $("farewellNote");

        const farewellPeople =
            $("farewellPeople");

        const farewellResultNote =
            $("farewellResultNote");

        const circleContainer =
            $("circleContainer");

        const circleScroll =
            $("circleScroll");

        const circleLegend =
            $("circleLegend");

        const relationshipSummary =
            $("relationshipSummary");

        const summaryDetails =
            $("summaryDetails");

        const previousQuestionBtn =
            $("previousQuestionBtn");

        const nextQuestionBtn =
            $("nextQuestionBtn");

        const saveResultBtn =
            $("saveResultBtn");

        const downloadImageBtn =
            $("downloadImageBtn");

        const clearBtn =
            $("clearBtn");

        const saveStatus =
            $("saveStatus");

        const previousPageBtn =
            $("previousPageBtn");

        const nextPageBtn =
            $("nextPageBtn");

        const zoomInBtn =
            $("zoomInBtn");

        const zoomOutBtn =
            $("zoomOutBtn");

        const zoomResetBtn =
            $("zoomResetBtn");

        const zoomLabel =
            $("zoomLabel");

        const measureCanvas =
            document.createElement("canvas");

        const measureContext =
            measureCanvas.getContext("2d");

        /* ========================================
           五、通用工具
        ======================================== */

        function showStatus(
            message,
            isError = false
        ) {

            saveStatus.textContent =
                message;

            saveStatus.classList.toggle(
                "is-error",
                isError
            );

        }

        function uniqueStrings(value) {

            if (!Array.isArray(value)) {

                return [];

            }

            return [...new Set(

                value

                    .filter(item =>
                        typeof item === "string"
                    )

                    .map(item =>
                        item.trim()
                    )

                    .filter(Boolean)

            )];

        }

        function getCurrentKey() {

            return questions[currentQuestion].key;

        }

        function getCurrentAnswers() {

            return state.zones[getCurrentKey()];

        }

        function hasPersonalData() {

            return (

                state.customCards.length > 0 ||

                Object.values(state.zones).some(

                    items => items.length > 0

                ) ||

                Boolean(state.farewellNote.trim()) ||

                currentQuestion > 0

            );

        }

        /* ========================================
           六、舊版資料轉換

           舊第一、第二題 → 新第一題
           舊第三題 → 新第二題
           舊第四、第五題 → 新第三題
           舊告別題 → 新第四題
        ======================================== */

        function restoreState(data) {

            const restored =
                createEmptyState();

            if (!data || typeof data !== "object") {

                return restored;

            }

            restored.customCards =
                uniqueStrings(data.customCards);

            restored.farewellNote =

                typeof data.farewellNote === "string"

                    ? data.farewellNote

                    : "";

            restored.savedAt =
                data.savedAt || null;

            const zones =
                data.zones || data.layers || {};

            const oldQuestion =

                Number.isInteger(data.currentQuestion)

                    ? data.currentQuestion

                    : 0;

            /* 讀取新版四題資料 */

            if (
                data.version === "3.0"
            ) {

                questions.forEach(question => {

                    restored.zones[question.key] =
                        uniqueStrings(
                            zones[question.key]
                        );

                });

                restored.currentQuestion =
                    Math.max(
                        0,
                        Math.min(3, oldQuestion)
                    );

            } else {

                /* 舊版五層或六題資料 */

                const oldZone = number =>

                    uniqueStrings(

                        zones[`zone${number}`] ||

                        zones[`layer${number}`] ||

                        []

                    );

                restored.zones.zone1 =
                    uniqueStrings([

                        ...oldZone(1),

                        ...oldZone(2)

                    ]);

                restored.zones.zone2 =
                    oldZone(3);

                restored.zones.zone3 =
                    uniqueStrings([

                        ...oldZone(4),

                        ...oldZone(5)

                    ]);

                restored.zones.farewell =
                    uniqueStrings(
                        zones.farewell
                    );

                const questionMapping =
                    [0, 0, 1, 2, 2, 3];

                restored.currentQuestion =

                    questionMapping[oldQuestion] ?? 0;

                /* 保留舊版各題資料以供研究核對 */

                restored.previousVersionData = {

                    version:
                        data.version || "legacy",

                    zones:
                        JSON.parse(
                            JSON.stringify(zones)
                        )

                };

            }

            if (
                data.previousVersionData &&
                !restored.previousVersionData
            ) {

                restored.previousVersionData =
                    data.previousVersionData;

            }

            return restored;

        }

        /* ========================================
           七、讀取個人暫存資料
        ======================================== */

        function loadData() {

            if (!window.LifeStorage) {

                showStatus(
                    "暫存系統尚未載入，請確認共用 JS。",
                    true
                );

                return;

            }

            let saved =
                LifeStorage.load(PAGE_KEY);

            const allData =
                LifeStorage.getAll();

            let migrated = false;

            /* 相容舊版同心圓獨立暫存 */

            if (!saved) {

                try {

                    const legacy =
                        localStorage.getItem(
                            LEGACY_KEY
                        );

                    if (legacy) {

                        saved =
                            JSON.parse(legacy);

                        migrated = true;

                    }

                } catch (error) {

                    console.warn(
                        "舊版資料讀取失敗。",
                        error
                    );

                }

            }

            if (
                saved &&
                saved.version !== "3.0"
            ) {

                migrated = true;

            }

            state =
                restoreState(saved);

            currentQuestion =
                state.currentQuestion;

            pageCompleted =

                allData[PAGE_KEY]?.completed === true;

            farewellNote.value =
                state.farewellNote;

            customInput.value = "";

            dirty = migrated;

        }

        /* ========================================
           八、共用暫存系統
        ======================================== */

        function getSaveData() {

            const data = {

                version: "3.0",

                type: "relationshipMap",

                customCards:
                    [...state.customCards],

                zones:
                    JSON.parse(
                        JSON.stringify(state.zones)
                    ),

                farewellNote:
                    state.farewellNote,

                currentQuestion:
                    currentQuestion,

                resultText:
                    buildResultText(),

                diagramSvg:

                    currentDiagram

                        ? new XMLSerializer()
                            .serializeToString(
                                currentDiagram
                            )

                        : "",

                savedAt:
                    new Date().toISOString()

            };

            if (state.previousVersionData) {

                data.previousVersionData =
                    state.previousVersionData;

            }

            return data;

        }

        function saveData(options = {}) {

            clearTimeout(saveTimer);

            const silent =
                options.silent === true;

            if (!window.LifeStorage) {

                showStatus(
                    "暫存系統尚未載入。",
                    true
                );

                return false;

            }

            /* 沒有內容且尚未完成 */

            if (
                !hasPersonalData() &&
                !pageCompleted &&
                !state.previousVersionData
            ) {

                const allData =
                    LifeStorage.getAll();

                if (allData[PAGE_KEY]) {

                    if (
                        !LifeStorage.clearPage(PAGE_KEY)
                    ) {

                        showStatus(
                            "清除空白紀錄失敗。",
                            true
                        );

                        return false;

                    }

                }

                dirty = false;

                showStatus("");

                return true;

            }

            /* 暫存個人紀錄 */

            const saved =
                LifeStorage.save(

                    PAGE_KEY,

                    getSaveData()

                );

            if (!saved) {

                showStatus(
                    "暫存失敗，請檢查瀏覽器設定或儲存空間。",
                    true
                );

                return false;

            }

            /* 更新全站完成狀態 */

            const progressSaved =

                pageCompleted

                    ? LifeStorage.complete(PAGE_KEY)

                    : LifeStorage.uncomplete(PAGE_KEY);

            if (!progressSaved) {

                showStatus(
                    "紀錄已暫存，但探索進度更新失敗。",
                    true
                );

                return false;

            }

            /* 成功移轉後清除舊版獨立暫存 */

            try {

                localStorage.removeItem(
                    LEGACY_KEY
                );

            } catch (error) {

                console.warn(error);

            }

            dirty = false;

            if (!silent) {

                showStatus(
                    "✓ 已暫存您的重要關係紀錄"
                );

            }

            return true;

        }

        function scheduleSave() {

            dirty = true;

            clearTimeout(saveTimer);

            showStatus("");

            saveTimer = setTimeout(() => {

                saveData({
                    silent: true
                });

            }, 400);

        }

        /* ========================================
           九、四題導覽
        ======================================== */

        function renderQuestionSteps() {

            questionSteps.replaceChildren();

            questions.forEach((question, index) => {

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "question-step";

                button.textContent =
                    String(index + 1);

                button.title =
                    question.topic;

                button.setAttribute(

                    "aria-label",

                    `第 ${index + 1} 題：${question.topic}`

                );

                const hasAnswer =

                    state.zones[question.key].length > 0 ||

                    (

                        question.key === "farewell" &&

                        Boolean(state.farewellNote.trim())

                    );

                if (hasAnswer) {

                    button.classList.add(
                        "has-answer"
                    );

                }

                if (
                    index === currentQuestion
                ) {

                    button.classList.add("active");

                    button.setAttribute(
                        "aria-current",
                        "step"
                    );

                }

                button.addEventListener(

                    "click",

                    () => changeQuestion(index)

                );

                questionSteps.appendChild(button);

            });

        }

        function changeQuestion(index) {

            if (

                index < 0 ||

                index >= questions.length

            ) {

                return;

            }

            currentQuestion = index;

            state.currentQuestion = index;

            activeCategory = null;

            customInput.value = "";

            renderQuestion();

            scheduleSave();

            questionTitle
                .closest(".question-box")
                .scrollIntoView({

                    behavior: "auto",

                    block: "nearest"

                });

        }

        function renderQuestion() {

            const question =
                questions[currentQuestion];

            questionNumber.textContent =

                `關係探索 ${currentQuestion + 1} / ${questions.length}`;

            questionTopic.textContent =
                question.topic;

            questionTitle.textContent =
                question.title;

            questionDescription.textContent =
                question.description;

            const isFarewell =
                question.key === "farewell";

            farewellOptions.hidden =
                !isFarewell;

            farewellNoteArea.hidden =
                !isFarewell;

            previousQuestionBtn.disabled =

                currentQuestion === 0;

            nextQuestionBtn.textContent =

                currentQuestion === questions.length - 1

                    ? "查看我的關係圖 →"

                    : "下一題 →";

            renderQuestionSteps();

            renderCardGroups();

            renderFarewellOptions();

            renderSelectedPeople();

        }

        /* ========================================
           十、關係分類與牌卡
        ======================================== */

        function createRelationCard(name) {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "relation-card";

            button.textContent =
                name;

            button.dataset.person =
                name;

            const selected =

                getCurrentAnswers().includes(name);

            button.classList.toggle(

                "selected",

                selected

            );

            button.setAttribute(

                "aria-pressed",

                String(selected)

            );

            button.addEventListener(

                "click",

                () => togglePerson(name)

            );

            return button;

        }

        function getGroups() {

            const groups =
                [...relationGroups];

            if (state.customCards.length > 0) {

                groups.push({

                    id: "custom",

                    title: "我的自訂關係",

                    icon: "✎",

                    items:
                        state.customCards

                });

            }

            return groups;

        }

        function renderCardGroups() {

            cardGroups.replaceChildren();

            getGroups().forEach(group => {

                const details =
                    document.createElement("details");

                details.className =
                    "card-group";

                details.dataset.category =
                    group.id;

                details.open =

                    activeCategory === group.id;

                const summary =
                    document.createElement("summary");

                summary.className =
                    "category-summary";

                const icon =
                    document.createElement("span");

                icon.className =
                    "category-icon";

                icon.textContent =
                    group.icon;

                icon.setAttribute(

                    "aria-hidden",

                    "true"

                );

                const name =
                    document.createElement("span");

                name.className =
                    "category-name";

                name.textContent =
                    group.title;

                const count =
                    document.createElement("small");

                count.className =
                    "category-count";

                const selectedCount =

                    group.items.filter(

                        item =>
                            getCurrentAnswers()
                                .includes(item)

                    ).length;

                count.textContent =

                    selectedCount

                        ? `已選擇 ${selectedCount} 項`

                        : "點選展開";

                name.appendChild(count);

                const arrow =
                    document.createElement("span");

                arrow.className =
                    "category-arrow";

                arrow.setAttribute(
                    "aria-hidden",
                    "true"
                );

                summary.append(

                    icon,

                    name,

                    arrow

                );

                const bank =
                    document.createElement("div");

                bank.className =
                    "card-bank";

                group.items.forEach(person => {

                    bank.appendChild(

                        createRelationCard(person)

                    );

                });

                details.append(

                    summary,

                    bank

                );

                /* 一次只展開一個關係類別 */

                summary.addEventListener(

                    "click",

                    event => {

                        event.preventDefault();

                        activeCategory =

                            details.open

                                ? null

                                : group.id;

                        cardGroups
                            .querySelectorAll(".card-group")
                            .forEach(element => {

                                element.open =

                                    element.dataset.category ===

                                    activeCategory;

                            });

                    }

                );

                cardGroups.appendChild(details);

            });

        }

        function renderFarewellOptions() {

            farewellOptionCards.replaceChildren();

            farewellChoices.forEach(name => {

                farewellOptionCards.appendChild(

                    createRelationCard(name)

                );

            });

        }

        /* ========================================
           十一、選擇及移除關係人

           不限制選擇人數
        ======================================== */

        function togglePerson(name) {

            const key =
                getCurrentKey();

            const answers =
                state.zones[key];

            if (answers.includes(name)) {

                state.zones[key] =

                    answers.filter(

                        item => item !== name

                    );

            } else if (

                key === "farewell" &&

                name === UNCERTAIN

            ) {

                /* 避免未決定與具體安排同時選擇 */

                state.zones[key] = [name];

            } else {

                state.zones[key] =

                    answers.filter(

                        item => item !== UNCERTAIN

                    );

                state.zones[key].push(name);

            }

            updateResults();

            refreshCardSelection();

            scheduleSave();

        }

        function refreshCardSelection() {

            const answers =
                getCurrentAnswers();

            document
                .querySelectorAll(
                    ".p4-page .relation-card"
                )
                .forEach(button => {

                    const selected =

                        answers.includes(
                            button.dataset.person
                        );

                    button.classList.toggle(

                        "selected",

                        selected

                    );

                    button.setAttribute(

                        "aria-pressed",

                        String(selected)

                    );

                });

            const groups =
                getGroups();

            cardGroups
                .querySelectorAll(".card-group")
                .forEach(details => {

                    const group =

                        groups.find(

                            item =>

                                item.id ===

                                details.dataset.category

                        );

                    if (!group) return;

                    const count =
                        details.querySelector(
                            ".category-count"
                        );

                    const total =

                        group.items.filter(

                            item =>
                                answers.includes(item)

                        ).length;

                    count.textContent =

                        total

                            ? `已選擇 ${total} 項`

                            : "點選展開";

                });

        }

        /* ========================================
           十二、自訂關係牌卡
        ======================================== */

        function addCustomCard() {

            const name =
                customInput.value.trim();

            if (!name) {

                customInput.focus();

                return;

            }

            const allNames = [

                ...relationGroups.flatMap(

                    group => group.items

                ),

                ...state.customCards,

                ...farewellChoices

            ];

            if (!allNames.includes(name)) {

                state.customCards.push(name);

                activeCategory = "custom";

            }

            if (

                farewellChoices.includes(name) &&

                getCurrentKey() !== "farewell"

            ) {

                showStatus(

                    "此選項屬於最後告別安排，請於第四題選擇。",

                    true

                );

                return;

            }

            if (

                !getCurrentAnswers().includes(name)

            ) {

                const key =
                    getCurrentKey();

                if (

                    key === "farewell" &&

                    name === UNCERTAIN

                ) {

                    state.zones[key] = [name];

                } else {

                    state.zones[key] =

                        state.zones[key].filter(

                            item => item !== UNCERTAIN

                        );

                    state.zones[key].push(name);

                }

            }

            customInput.value = "";

            renderCardGroups();

            renderFarewellOptions();

            updateResults();

            scheduleSave();

        }

        /* ========================================
           十三、顯示本題已選擇的人
        ======================================== */

        function renderSelectedPeople() {

            selectedPeople.replaceChildren();

            const people =
                getCurrentAnswers();

            selectedCount.textContent =

                `已選擇 ${people.length} 項`;

            emptySelection.hidden =

                people.length > 0;

            people.forEach(person => {

                const chip =
                    document.createElement("span");

                chip.className =
                    "selected-chip";

                const label =
                    document.createElement("span");

                label.textContent =
                    person;

                const remove =
                    document.createElement("button");

                remove.type = "button";

                remove.className =
                    "remove-chip";

                remove.textContent =
                    "×";

                remove.setAttribute(

                    "aria-label",

                    `移除 ${person}`

                );

                remove.addEventListener(

                    "click",

                    () => togglePerson(person)

                );

                chip.append(

                    label,

                    remove

                );

                selectedPeople.appendChild(chip);

            });

        }

        /* ========================================
           十四、SVG 繪圖工具
        ======================================== */

        function svgElement(
            tag,
            attrs = {},
            text = null
        ) {

            const element =

                document.createElementNS(

                    SVG_NS,

                    tag

                );

            Object.entries(attrs)
                .forEach(([key, value]) => {

                    element.setAttribute(

                        key,

                        String(value)

                    );

                });

            if (text !== null) {

                element.textContent =
                    String(text);

            }

            return element;

        }

        function measureText(
            text,
            fontSize = 22
        ) {

            if (measureContext) {

                measureContext.font =

                    `600 ${fontSize}px "Chiron GoRound TC", sans-serif`;

                return Math.max(

                    measureContext.measureText(text).width,

                    Array.from(String(text)).length *
                    fontSize * 0.65

                );

            }

            return Array.from(
                String(text)
            ).length * fontSize;

        }

        /* 長名稱自動換行 */

        function wrapText(
            text,
            maxWidth,
            fontSize = 22
        ) {

            const lines = [];

            String(text)
                .split("\n")
                .forEach(paragraph => {

                    let line = "";

                    for (const character of paragraph) {

                        const candidate =
                            line + character;

                        if (

                            line &&

                            measureText(

                                candidate,

                                fontSize

                            ) > maxWidth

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

        /* ========================================
           十五、三層同心圓配置

           由內向外：
           自己
           醫療討論與託付
           陪伴與支持
           重要關係

           長文字自動換行
           不截斷任何關係名稱
        ======================================== */

        function calculateRingLayout() {

            const centerRadius = 40;

            const fontSize = 24;

            let innerRadius =
                centerRadius;

            const layouts = [];

            /* 由第三題往第一題繪製 */

            for (let i = 2; i >= 0; i--) {

                const question =
                    questions[i];

                const people =
                    state.zones[question.key];

                const labels = people.map(person => {

                    const lines =
                        wrapText(

                            person,

                            168,

                            fontSize

                        );

                    const width = Math.max(

                        68,

                        ...lines.map(line =>

                            measureText(

                                line,

                                fontSize

                            ) + 22

                        )

                    );

                    const height = Math.max(

                        42,

                        lines.length *
                        fontSize * 1.18 + 14

                    );

                    return {

                        person,

                        lines,

                        width,

                        height,

                        diagonal:

                            Math.hypot(

                                width,

                                height

                            )

                    };

                });

                const maxDiagonal =

                    Math.max(

                        78,

                        ...labels.map(

                            label => label.diagonal

                        )

                    );

                const padding =
                    8;

                const safeRadius =

                    maxDiagonal / 2 + padding;

                const count =
                    labels.length;

                /* 依照牌卡數量計算圓周所需空間 */

                const requiredRadius =

                    count > 1

                        ? (maxDiagonal + 8) /

                          (

                              2 *

                              Math.sin(

                                  Math.PI / count

                              )

                          )

                        : 0;

                let labelRadius;

                let outerRadius;

                if (count === 0) {

                    /* 空白圈層不需要過大 */

                    labelRadius =
                        innerRadius + 36;

                    outerRadius =
                        innerRadius + 72;

                } else {

                    labelRadius = Math.max(

                        innerRadius + safeRadius,

                        requiredRadius

                    );

                    outerRadius = Math.max(

                        innerRadius + 72,

                        labelRadius + safeRadius

                    );

                }

                layouts.push({

                    question,

                    labels,

                    fontSize,

                    labelRadius,

                    outerRadius

                });

                innerRadius =
                    outerRadius;

            }

            return {

                centerRadius,

                outerRadius:
                    innerRadius,

                layouts

            };

        }

        /* ========================================
           十六、繪製三層同心圓
        ======================================== */

        function renderCircle() {

            const oldScrollLeft =
                circleScroll.scrollLeft;

            const oldScrollTop =
                circleScroll.scrollTop;

            circleContainer.replaceChildren();

            const layout =
                calculateRingLayout();

            const size =

                Math.ceil(

                    layout.outerRadius * 2 + 24

                );

            const center =
                size / 2;

            const svg =
                svgElement("svg", {

                    xmlns:
                        SVG_NS,

                    width:
                        size,

                    height:
                        size,

                    viewBox:
                        `0 0 ${size} ${size}`,

                    role:
                        "img",

                    "aria-label":
                        "我的三層生命關係同心圓",

                    "font-family":
                        "Chiron GoRound TC, Microsoft JhengHei, sans-serif"

                });

            /* 背景 */

            svg.appendChild(

                svgElement("rect", {

                    x: 0,

                    y: 0,

                    width: size,

                    height: size,

                    fill: "#fffdf5"

                })

            );

            /* 由外往內畫出三層圓 */

            [...layout.layouts]
                .reverse()
                .forEach(ring => {

                    svg.appendChild(

                        svgElement("circle", {

                            cx: center,

                            cy: center,

                            r: ring.outerRadius,

                            fill:
                                ring.question.color,

                            stroke:
                                "#a1ae88",

                            "stroke-width":
                                1.5

                        })

                    );

                });

            /* 繪製每一層的全部關係牌卡 */

            layout.layouts.forEach(

                (ring, ringIndex) => {

                    const count =
                        ring.labels.length;

                    ring.labels.forEach(

                        (label, index) => {

                            const angle =

                                -Math.PI / 2 +

                                ringIndex * 0.25 +

                                index *

                                Math.PI * 2 /

                                Math.max(1, count);

                            const x =

                                center +

                                ring.labelRadius *

                                Math.cos(angle);

                            const y =

                                center +

                                ring.labelRadius *

                                Math.sin(angle);

                            const group =
                                svgElement("g");

                            group.appendChild(

                                svgElement(

                                    "title",

                                    {},

                                    label.person

                                )

                            );

                            group.appendChild(

                                svgElement("rect", {

                                    x:
                                        x - label.width / 2,

                                    y:
                                        y - label.height / 2,

                                    width:
                                        label.width,

                                    height:
                                        label.height,

                                    rx:
                                        16,

                                    fill:
                                        "#fffdf5",

                                    stroke:
                                        "#a1ae88",

                                    "stroke-width":
                                        1

                                })

                            );

                            const lineHeight =

                                ring.fontSize * 1.18;

                            const firstY =

                                y -

                                (

                                    label.lines.length - 1

                                ) * lineHeight / 2 +

                                ring.fontSize * 0.34;

                            label.lines.forEach(

                                (line, lineIndex) => {

                                    group.appendChild(

                                        svgElement("text", {

                                            x,

                                            y:
                                                firstY +

                                                lineIndex *
                                                lineHeight,

                                            "text-anchor":
                                                "middle",

                                            "font-size":
                                                ring.fontSize,

                                            "font-weight":
                                                600,

                                            fill:
                                                "#6c584c"

                                        }, line)

                                    );

                                }

                            );

                            svg.appendChild(group);

                        }

                    );

                }

            );

            /* 中心：自己 */

            svg.appendChild(

                svgElement("circle", {

                    cx: center,

                    cy: center,

                    r: layout.centerRadius,

                    fill: "#79895e",

                    stroke: "#65764c",

                    "stroke-width": 1.5

                })

            );

            svg.appendChild(

                svgElement("text", {

                    x: center,

                    y: center + 8,

                    "text-anchor":
                        "middle",

                    "font-size":
                        26,

                    "font-weight":
                        700,

                    fill:
                        "#ffffff"

                }, "自己")

            );

            currentDiagram =
                svg.cloneNode(true);

            circleContainer.appendChild(svg);

            applyZoom(false);

            circleScroll.scrollLeft =
                oldScrollLeft;

            circleScroll.scrollTop =
                oldScrollTop;

        }

        /* ========================================
           十七、同心圓放大、縮小
        ======================================== */

        function applyZoom(centerView = true) {

            const oldWidth =

                circleContainer.getBoundingClientRect().width ||

                circleScroll.clientWidth;

            const oldCenterX =

                circleScroll.scrollLeft +

                circleScroll.clientWidth / 2;

            const oldCenterY =

                circleScroll.scrollTop +

                circleScroll.clientHeight / 2;

            const baseWidth =
                circleScroll.clientWidth;

            const newWidth =

                Math.max(

                    1,

                    baseWidth * zoomLevel

                );

            circleContainer.style.width =

                `${newWidth}px`;

            zoomLabel.textContent =

                `${Math.round(zoomLevel * 100)}%`;

            zoomOutBtn.disabled =
                zoomLevel <= 1;

            zoomInBtn.disabled =
                zoomLevel >= 6;

            if (centerView) {

                const ratio =

                    newWidth /

                    Math.max(1, oldWidth);

                circleScroll.scrollLeft =

                    oldCenterX * ratio -

                    circleScroll.clientWidth / 2;

                circleScroll.scrollTop =

                    oldCenterY * ratio -

                    circleScroll.clientHeight / 2;

            }

            if (zoomLevel === 1) {

                circleScroll.scrollLeft = 0;

                circleScroll.scrollTop = 0;

            }

        }

        zoomInBtn.addEventListener(

            "click",

            () => {

                zoomLevel = Math.min(

                    6,

                    zoomLevel + 0.5

                );

                applyZoom();

            }

        );

        zoomOutBtn.addEventListener(

            "click",

            () => {

                zoomLevel = Math.max(

                    1,

                    zoomLevel - 0.5

                );

                applyZoom();

            }

        );

        zoomResetBtn.addEventListener(

            "click",

            () => {

                zoomLevel = 1;

                applyZoom();

            }

        );

        window.addEventListener(

            "resize",

            () => applyZoom(false)

        );

        /* ========================================
           十八、同心圓圖例
        ======================================== */

        function renderLegend() {

            circleLegend.replaceChildren();

            const items = [

                ...questions.slice(0, 3),

                {

                    short: "自己",

                    color: "#79895e"

                }

            ];

            items.forEach(item => {

                const legend =
                    document.createElement("div");

                legend.className =
                    "legend-item";

                const dot =
                    document.createElement("span");

                dot.className =
                    "legend-dot";

                dot.style.backgroundColor =
                    item.color;

                const label =
                    document.createElement("span");

                label.textContent =
                    item.short;

                legend.append(

                    dot,

                    label

                );

                circleLegend.appendChild(legend);

            });

        }

        /* ========================================
           十九、完整文字整理
        ======================================== */

        function renderSummary() {

            relationshipSummary.replaceChildren();

            questions
                .slice(0, 3)
                .forEach((question, index) => {

                    const item =
                        document.createElement("div");

                    item.className =
                        "summary-item";

                    item.style.borderLeftColor =
                        question.color;

                    const title =
                        document.createElement("h4");

                    title.textContent =

                        `${index + 1}. ${question.topic}`;

                    const people =
                        document.createElement("p");

                    people.textContent =

                        state.zones[question.key].length

                            ? state.zones[question.key]
                                .join("、")

                            : "尚未選擇";

                    item.append(

                        title,

                        people

                    );

                    relationshipSummary.appendChild(item);

                });

        }

        function buildResultText() {

            const lines = [

                "【我的生命關係探索】",

                ""

            ];

            questions.forEach((question, index) => {

                lines.push(

                    `${index + 1}. ${question.topic}`

                );

                lines.push(

                    question.title

                );

                lines.push(

                    state.zones[question.key].length

                        ? state.zones[question.key]
                            .join("、")

                        : "尚未選擇"

                );

                lines.push("");

            });

            lines.push(

                "關於最後告別的補充想法"

            );

            lines.push(

                state.farewellNote ||

                "尚未填寫"

            );

            return lines.join("\n");

        }

        /* ========================================
           二十、最後告別安排
        ======================================== */

        function renderFarewellResult() {

            farewellPeople.replaceChildren();

            const people =
                state.zones.farewell;

            if (people.length === 0) {

                const empty =
                    document.createElement("p");

                empty.className =
                    "empty-selection";

                empty.textContent =
                    "尚未選擇";

                farewellPeople.appendChild(empty);

            } else {

                people.forEach(person => {

                    const tag =
                        document.createElement("span");

                    tag.className =
                        "farewell-tag";

                    tag.textContent =
                        person;

                    farewellPeople.appendChild(tag);

                });

            }

            farewellResultNote.textContent =

                state.farewellNote

                    ? `補充想法：${state.farewellNote}`

                    : "";

            farewellResultNote.hidden =

                !state.farewellNote;

        }

        /* ========================================
           二十一、即時更新探索結果
        ======================================== */

        function updateResults() {

            renderQuestionSteps();

            renderSelectedPeople();

            renderCircle();

            renderSummary();

            renderFarewellResult();

        }

        /* ========================================
           二十二、建立完整圖片輸出

           包含：
           1. 三層同心圓
           2. 圈層圖例
           3. 四題完整選擇結果
           4. 最後告別補充
        ======================================== */

        function createExportSVG() {

            if (!currentDiagram) {

                renderCircle();

            }

            const diagramWidth =

                Number(

                    currentDiagram.getAttribute("width")

                );

            const width = Math.max(

                900,

                diagramWidth + 80

            );

            const margin = 40;

            const diagramY = 110;

            let currentY =

                diagramY +

                diagramWidth +

                48;

            const content = [];

            /* 圖例及完整文字整理 */

            function addTextLines(

                text,

                fontSize,

                color,

                weight = 400

            ) {

                const lines =
                    wrapText(

                        text,

                        width - margin * 2,

                        fontSize

                    );

                lines.forEach(line => {

                    content.push(

                        svgElement("text", {

                            x: margin,

                            y: currentY,

                            fill: color,

                            "font-size":
                                fontSize,

                            "font-weight":
                                weight

                        }, line)

                    );

                    currentY +=

                        fontSize * 1.65;

                });

            }

            /* 三層同心圓圖例 */

            questions
                .slice(0, 3)
                .forEach(question => {

                    content.push(

                        svgElement("rect", {

                            x: margin,

                            y: currentY - 18,

                            width: 20,

                            height: 20,

                            rx: 4,

                            fill: question.color,

                            stroke: "#a1ae88"

                        })

                    );

                    content.push(

                        svgElement("text", {

                            x: margin + 32,

                            y: currentY,

                            fill: "#6c584c",

                            "font-size": 20

                        }, question.topic)

                    );

                    currentY += 33;

                });

            currentY += 20;

            /* 完整保留四題所有答案 */

            questions.forEach((question, index) => {

                addTextLines(

                    `${index + 1}. ${question.topic}`,

                    25,

                    "#53613f",

                    700

                );

                addTextLines(

                    state.zones[question.key].length

                        ? state.zones[question.key]
                            .join("、")

                        : "尚未選擇",

                    22,

                    "#6c584c"

                );

                currentY += 20;

            });

            addTextLines(

                "關於最後告別的補充想法",

                24,

                "#53613f",

                700

            );

            addTextLines(

                state.farewellNote ||

                "尚未填寫",

                22,

                "#6c584c"

            );

            currentY += 25;

            addTextLines(

                "圈層代表不同生命情境，不代表感情的親疏或重要程度排名。",

                17,

                "#887768"

            );

            addTextLines(

                "本紀錄僅供個人探索，不等同正式指定醫療委任代理人或其他法律文件。",

                17,

                "#887768"

            );

            const height =

                Math.ceil(

                    currentY + 40

                );

            const svg =
                svgElement("svg", {

                    xmlns: SVG_NS,

                    width,

                    height,

                    viewBox:
                        `0 0 ${width} ${height}`,

                    "font-family":
                        "Chiron GoRound TC, Microsoft JhengHei, sans-serif"

                });

            svg.appendChild(

                svgElement("rect", {

                    width,

                    height,

                    fill:
                        "#fffdf5"

                })

            );

            svg.appendChild(

                svgElement("text", {

                    x: width / 2,

                    y: 50,

                    "text-anchor":
                        "middle",

                    "font-size":
                        32,

                    "font-weight":
                        700,

                    fill:
                        "#6c584c"

                }, "我的生命關係圖")

            );

            svg.appendChild(

                svgElement("text", {

                    x: width / 2,

                    y: 82,

                    "text-anchor":
                        "middle",

                    "font-size":
                        18,

                    fill:
                        "#887768"

                }, "生命旅程中的決策輔助網")

            );

            const diagram =
                currentDiagram.cloneNode(true);

            diagram.setAttribute(

                "x",

                (width - diagramWidth) / 2

            );

            diagram.setAttribute(

                "y",

                diagramY

            );

            svg.appendChild(diagram);

            content.forEach(element => {

                svg.appendChild(element);

            });

            return {

                svg,

                width,

                height

            };

        }

        /* ========================================
           二十三、下載圖片
        ======================================== */

        function downloadBlob(blob, filename) {

            const url =
                URL.createObjectURL(blob);

            const link =
                document.createElement("a");

            link.href =
                url;

            link.download =
                filename;

            document.body.appendChild(link);

            link.click();

            link.remove();

            setTimeout(() => {

                URL.revokeObjectURL(url);

            }, 3000);

        }

        async function downloadImage() {

            downloadImageBtn.disabled = true;

            try {

                if (document.fonts?.ready) {

                    await document.fonts.ready;

                }

                renderCircle();

                const exported =
                    createExportSVG();

                const svgText =

                    new XMLSerializer()
                        .serializeToString(
                            exported.svg
                        );

                const svgBlob =
                    new Blob(

                        [svgText],

                        {

                            type:
                                "image/svg+xml;charset=utf-8"

                        }

                    );

                const date =
                    new Date();

                const dateString = [

                    date.getFullYear(),

                    String(

                        date.getMonth() + 1

                    ).padStart(2, "0"),

                    String(

                        date.getDate()

                    ).padStart(2, "0")

                ].join("-");

                const filename =

                    `我的生命關係圖_${dateString}`;

                /* 大量資料時使用 SVG，
                   避免圖片解析度過低 */

                if (

                    exported.width > 7000 ||

                    exported.height > 7000 ||

                    exported.width *
                    exported.height > 24000000

                ) {

                    downloadBlob(

                        svgBlob,

                        filename + ".svg"

                    );

                    showStatus(

                        "關係內容較多，已改用可放大檢視的 SVG 圖片輸出。"

                    );

                    return;

                }

                const url =
                    URL.createObjectURL(svgBlob);

                try {

                    const image =
                        new Image();

                    await new Promise(

                        (resolve, reject) => {

                            image.onload =
                                resolve;

                            image.onerror =
                                reject;

                            image.src =
                                url;

                        }

                    );

                    const scale = Math.min(

                        2,

                        7000 / exported.width,

                        7000 / exported.height,

                        Math.sqrt(

                            24000000 /

                            (

                                exported.width *

                                exported.height

                            )

                        )

                    );

                    const canvas =
                        document.createElement("canvas");

                    canvas.width =

                        Math.ceil(

                            exported.width * scale

                        );

                    canvas.height =

                        Math.ceil(

                            exported.height * scale

                        );

                    const context =
                        canvas.getContext("2d");

                    if (!context) {

                        throw new Error(

                            "Canvas unavailable"

                        );

                    }

                    context.fillStyle =
                        "#fffdf5";

                    context.fillRect(

                        0,

                        0,

                        canvas.width,

                        canvas.height

                    );

                    context.drawImage(

                        image,

                        0,

                        0,

                        canvas.width,

                        canvas.height

                    );

                    const pngBlob =
                        await new Promise(resolve => {

                            canvas.toBlob(

                                resolve,

                                "image/png"

                            );

                        });

                    if (!pngBlob) {

                        throw new Error(

                            "PNG export failed"

                        );

                    }

                    downloadBlob(

                        pngBlob,

                        filename + ".png"

                    );

                    showStatus(

                        "已產生生命關係圖下載檔案。"

                    );

                } catch (error) {

                    /* PNG 失敗時保留完整 SVG */

                    downloadBlob(

                        svgBlob,

                        filename + ".svg"

                    );

                    showStatus(

                        "此瀏覽器無法轉換 PNG，已改用 SVG 圖片輸出。"

                    );

                } finally {

                    URL.revokeObjectURL(url);

                }

            } catch (error) {

                console.error(error);

                showStatus(

                    "圖片輸出失敗，您的個人紀錄仍可另外暫存。",

                    true

                );

            } finally {

                downloadImageBtn.disabled = false;

            }

        }

        /* ========================================
           二十四、重新選擇
        ======================================== */

        function clearAll() {

            const confirmed =
                window.confirm(

                    "確定要清除本頁所有關係選擇、告別安排及探索進度嗎？"

                );

            if (!confirmed) {

                return;

            }

            clearTimeout(saveTimer);

            if (!window.LifeStorage) {

                showStatus(

                    "暫存系統尚未載入，無法確認清除紀錄。",

                    true

                );

                return;

            }

            try {

                localStorage.removeItem(

                    LEGACY_KEY

                );

                if (

                    !LifeStorage.clearPage(

                        PAGE_KEY

                    )

                ) {

                    throw new Error(

                        "Clear failed"

                    );

                }

            } catch (error) {

                showStatus(

                    "清除紀錄失敗，請檢查瀏覽器設定。",

                    true

                );

                return;

            }

            state =
                createEmptyState();

            currentQuestion = 0;

            pageCompleted = false;

            activeCategory = null;

            zoomLevel = 1;

            dirty = false;

            customInput.value = "";

            farewellNote.value = "";

            summaryDetails.open = false;

            renderQuestion();

            updateResults();

            applyZoom();

            showStatus("");

        }

        /* ========================================
           二十五、題目操作按鈕
        ======================================== */

        previousQuestionBtn.addEventListener(

            "click",

            () => changeQuestion(

                currentQuestion - 1

            )

        );

        nextQuestionBtn.addEventListener(

            "click",

            () => {

                if (

                    currentQuestion < questions.length - 1

                ) {

                    changeQuestion(

                        currentQuestion + 1

                    );

                } else {

                    saveData({

                        silent: true

                    });

                    summaryDetails.open = true;

                    $("relationshipResult")
                        .scrollIntoView({

                            behavior: "auto",

                            block: "nearest"

                        });

                }

            }

        );

        addCustomBtn.addEventListener(

            "click",

            addCustomCard

        );

        customInput.addEventListener(

            "keydown",

            event => {

                if (event.key === "Enter") {

                    event.preventDefault();

                    addCustomCard();

                }

            }

        );

        farewellNote.addEventListener(

            "input",

            () => {

                state.farewellNote =
                    farewellNote.value;

                renderFarewellResult();

                renderQuestionSteps();

                scheduleSave();

            }

        );

        saveResultBtn.addEventListener(

            "click",

            () => saveData()

        );

        downloadImageBtn.addEventListener(

            "click",

            downloadImage

        );

        clearBtn.addEventListener(

            "click",

            clearAll

        );

        /* ========================================
           二十六、上一站與下一站

           下一站自動更新探索進度
           不強制回答四題
        ======================================== */

        function handlePageNavigation(event) {

            const isNext =

                event.currentTarget.id ===

                "nextPageBtn";

            const destination =
                event.currentTarget.href;

            const previousCompleted =
                pageCompleted;

            const modifiedClick =

                event.ctrlKey ||

                event.metaKey ||

                event.shiftKey ||

                event.altKey;

            if (!modifiedClick) {

                event.preventDefault();

            }

            if (isNext) {

                pageCompleted = true;

                dirty = true;

            }

            const saved =
                saveData({

                    silent: true

                });

            if (!saved) {

                const continueAnyway =
                    window.confirm(

                        "個人紀錄暫存未完成，是否仍要離開本頁？"

                    );

                if (!continueAnyway) {

                    event.preventDefault();

                    pageCompleted =
                        previousCompleted;

                    return;

                }

                dirty = false;

                clearTimeout(saveTimer);

            }

            if (!modifiedClick) {

                window.location.href =
                    destination;

            }

        }

        previousPageBtn.addEventListener(

            "click",

            handlePageNavigation

        );

        nextPageBtn.addEventListener(

            "click",

            handlePageNavigation

        );

        /* ========================================
           二十七、離開頁面前暫存
        ======================================== */

        window.addEventListener(

            "pagehide",

            () => {

                if (dirty) {

                    saveData({

                        silent: true

                    });

                }

            }

        );

        document.addEventListener(

            "visibilitychange",

            () => {

                if (

                    document.visibilityState === "hidden" &&

                    dirty

                ) {

                    saveData({

                        silent: true

                    });

                }

            }

        );

        /* 從上一頁返回時重新讀取 */

        window.addEventListener(

            "pageshow",

            event => {

                if (event.persisted && !dirty) {

                    loadData();

                    activeCategory = null;

                    renderQuestion();

                    updateResults();

                    if (dirty) {

                        saveData({

                            silent: true

                        });

                    }

                }

            }

        );

        /* ========================================
           二十八、初始化
        ======================================== */

        loadData();

        renderLegend();

        renderQuestion();

        updateResults();

        /* 儲存舊版轉換後的資料 */

        if (dirty) {

            saveData({

                silent: true

            });

        }

        /* 字體載入完成後重新繪製 */

        if (document.fonts?.ready) {

            document.fonts.ready.then(() => {

                renderCircle();

                if (

                    hasPersonalData() ||

                    pageCompleted ||

                    state.previousVersionData

                ) {

                    scheduleSave();

                }

            });

        }

    }

    /* 等待 HTML 載入 */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();
