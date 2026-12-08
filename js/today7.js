
/* ========================================
   P7｜寫寫未來準備

   六大探索主題
   自由複選與文字書寫
   即時個人紀錄
   LifeStorage 共用暫存
   舊版資料轉換
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p7";

    const LEGACY_KEY =
        "futurePreparationFormData";

    /* ========================================
       一、六大未來準備主題
    ======================================== */

    const sections = [

        {

            key: "medical",

            icon: "🌿",

            title: "生活與醫療價值",

            question:
                "如果未來面臨重大疾病或生命末期，您最重視的是什麼？",

            description:
                "想想什麼樣的生活品質對您而言是重要的。您可以選擇一項或多項，也可以暫時保留想法。",

            options: [

                "盡量延長生命，陪家人久一點",

                "保有意識清醒",

                "保有身體自主,行動自如",

                "不要造成家人照顧與經濟負擔",

                "減少經濟負擔",

                "維護自己的尊嚴",

                "尊重自己的宗教與信仰",

                "目前還不確定"

            ],

            exclusive: [
                "目前還不確定"
            ],

            placeholder:
                "對於未來的生活品質、醫療或照顧，您還有哪些想法？"

        },

        {

            key: "finance",

            icon: "📁",

            title: "財務與文件準備",

            question:
                "關於未來的財務與重要文件，您目前有哪些準備？",

            description:
                "您可以想想未來的生活費用、照顧安排，以及重要文件是否已經整理。",

            options: [

                "已整理房產/保險/重要財物等相關資訊，並告知信任的人文件所在",

                "已整理重要相關財務與文件，但未告知其他人",

                "尚未開始準備，希望有人協助整理",

                "尚未開始準備，不急著整理",

                "不知道從何開始"

            ],

            exclusive: [],

            placeholder:
                "還有哪些事情想要準備？亦或是想要把這些事情交代給誰？"

        },

        {

            key: "oldPlace",

            icon: "🏡",

            title: "未來照顧地點",

            question:
                "如果未來需要長期照顧，您希望在哪裡生活？",

            description:
                "想想什麼樣的生活環境能讓您感到自在、安心，並獲得適合自己的照顧。",

            options: [

                "自己的家",

                "親友家",

                "醫院(如安寧病房)",

                "機構式住宿（如養護之家,長照機構,護理之家等...）",

                "集合住宿（如老人公寓,養生村,樂齡宅等...）",

                "目前還不確定"

            ],

            exclusive: [
                "目前還不確定"
            ],

            placeholder:
                "為什麼這個地方對您而言是重要的？您期待什麼樣的照顧方式？"

        },

        {

            key: "lastPlace",

            icon: "🌅",

            title: "生命最後的所在",

            question:
                "如果有一天生命即將走到終點，您希望在哪裡度過最後的時光？",

            description:
                "想想您所期待的環境、熟悉的生活感受，以及適合自己的照護安排。",

            options: [

                "自己的家",

                "親友家",

                "醫院(如安寧病房)",

                "機構式住宿（如養護之家,長照機構,護理之家等...）",

                "集合住宿（如老人公寓,養生村,樂齡宅等...）",

                "依照當時的照護需求決定",

                "目前還不確定"

            ],

            exclusive: [
                "目前還不確定"
            ],

            placeholder:
                "您希望那個地方帶給自己什麼樣的感受？那段時光對您而言，最重要的是什麼？"

        },

        {

            key: "funeral",

            icon: "🌼",

            title: "告別與身後安排",

            question:
                "您希望自己的告別方式是什麼樣子？",

            description:
                "您可以思考自己期待的告別氣氛、儀式與身後安排，也可以將決定留給重要的人。",

            options: [

                "風光熱鬧辦理",

                "依照宗教或信仰",

                "不希望太鋪張",

                "尊重重要他人的安排",

                "不希望舉辦告別式",

                "目前還沒有想法"

            ],

            exclusive: [
                "目前還沒有想法"
            ],

            placeholder:
                "例如：希望播放的音樂、照片、儀式、想留下的物品，或其他想交代的心願。"

        },

        {

            key: "words",

            icon: "💌",

            title: "想留下的話",

            question:
                "如果可以為生命中的重要關係留下一些話，您想說些什麼？",

            description:
                "可以是一份感謝、一句祝福，也可以是一些曾經沒有機會說出口的心意。您也可以寫給自己。",

            options: [

                "感謝",

                "道歉",

                "表達愛與關懷",

                "祝福",

                "道別",

                "生命經驗與叮嚀",

                "想對自己說的話"

            ],

            exclusive: [],

            placeholder:
                "可以寫給一個人、很多人，也可以寫給自己……"

        }

    ];

    /* ========================================
       二、舊版選項文字轉換

       未能對應的內容會保留原文
    ======================================== */

    const legacyOptionMap = {

        medical: {

            "盡量延長生命，陪家人久一點":
                [
                    "盡可能延長生命",
                    "有更多時間陪伴重要的人"
                ],

            "保有意識清醒":
                ["保有清楚的意識"],

            "保有身體自主,行動自如":
                ["維持身體自主與行動能力"],

            "造成家人照顧與經濟負擔":
                [
                    "減少重要他人的照顧負擔",
                    "減少經濟負擔"
                ]

        },

        finance: {

            "希望家人協助":
                ["希望有人協助整理"],

            "還沒有整理":
                ["尚未開始準備"]

        },

        oldPlace: {

            "自己家":
                ["自己的家"],

            "長照機構/安養中心":
                ["長照機構或安養中心"],

            "其它":
                ["目前還不確定"]

        },

        lastPlace: {

            "家裡":
                ["自己的家"],

            "其它":
                ["目前還不確定"]

        },

        funeral: {

            "依照宗教或信仰":
                ["依照宗教或信仰"],

            "家人決定即可":
                ["尊重重要他人的安排"],

            "溫馨、有回憶":
                ["溫馨且充滿回憶"],

            "還沒想過":
                ["目前還沒有想法"]

        }

    };

    /* ========================================
       三、建立初始資料
    ======================================== */

    function createEmptyData() {

        const responses = {};

        sections.forEach(section => {

            responses[section.key] = {

                selected: [],

                note: "",

                legacySelected: []

            };

        });

        return {

            version: "2.0",

            type: "futurePreparation",

            responses,

            currentQuestion: 0,

            savedAt: null

        };

    }

    let data = createEmptyData();

    let currentQuestion = 0;

    let pageCompleted = false;

    let dirty = false;

    let saveTimer = null;

    /* ========================================
       四、初始化頁面
    ======================================== */

    function initPage() {

        const $ = id =>
            document.getElementById(id);

        const topicGrid =
            $("topicGrid");

        const questionNumber =
            $("questionNumber");

        const questionIcon =
            $("questionIcon");

        const questionTopic =
            $("questionTopic");

        const questionTitle =
            $("questionTitle");

        const questionDescription =
            $("questionDescription");

        const optionGrid =
            $("optionGrid");

        const futureNote =
            $("futureNote");

        const previousQuestionBtn =
            $("previousQuestionBtn");

        const nextQuestionBtn =
            $("nextQuestionBtn");

        const futureProgressText =
            $("futureProgressText");

        const futureProgressFill =
            $("futureProgressFill");

        const futureProgressTrack =
            $("futureProgressTrack");

        const futureSummary =
            $("futureSummary");

        const saveBtn =
            $("saveBtn");

        const clearAllBtn =
            $("clearAllBtn");

        const saveStatus =
            $("saveStatus");

        const previousPageBtn =
            $("previousPageBtn");

        const nextPageBtn =
            $("nextPageBtn");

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

        function getCurrentSection() {

            return sections[currentQuestion];

        }

        function getCurrentResponse() {

            const section =
                getCurrentSection();

            return data.responses[section.key];

        }

        function hasAnswer(section) {

            const response =
                data.responses[section.key];

            return Boolean(

                response.selected.length ||

                response.note.trim() ||

                response.legacySelected.length

            );

        }

        function hasPersonalData() {

            return (

                sections.some(hasAnswer) ||

                currentQuestion > 0 ||

                Boolean(data.previousVersionData)

            );

        }

        /* ========================================
           六、舊版資料轉換

           舊版 selected 字串
           新版 selected 陣列
        ======================================== */

        function restoreData(savedData) {

            const restored =
                createEmptyData();

            if (

                !savedData ||

                typeof savedData !== "object"

            ) {

                return restored;

            }

            /* 支援舊版可編輯檔的外層格式 */

            const source =

                savedData.type ===
                "futurePreparationFormEditableFile"

                    ? savedData.data || {}

                    : savedData;

            const oldResponses =
                source.responses || {};

            const isCurrentVersion =

                source.version === "2.0" &&

                source.type === "futurePreparation";

            sections.forEach(section => {

                const response =
                    oldResponses[section.key] || {};

                const selectedValues =

                    Array.isArray(response.selected)

                        ? uniqueStrings(response.selected)

                        : typeof response.selected ===
                          "string" && response.selected.trim()

                            ? [response.selected.trim()]

                            : [];

                const converted = [];

                const retained =

                    uniqueStrings(response.legacySelected);

                selectedValues.forEach(value => {

                    /* 已符合新版選項 */

                    if (
                        section.options.includes(value)
                    ) {

                        converted.push(value);

                        return;

                    }

                    /* 可直接轉換的舊版選項 */

                    const mapped =

                        legacyOptionMap[section.key]?.[value];

                    if (Array.isArray(mapped)) {

                        converted.push(...mapped);

                        return;

                    }

                    /* 無法確認語意時保留原文 */

                    retained.push(value);

                });

                restored.responses[section.key] = {

                    selected:
                        uniqueStrings(converted),

                    note:

                        typeof response.note === "string"

                            ? response.note

                            : "",

                    legacySelected:
                        uniqueStrings(retained)

                };

            });

            restored.currentQuestion =

                Number.isInteger(source.currentQuestion)

                    ? Math.max(

                        0,

                        Math.min(

                            sections.length - 1,

                            source.currentQuestion

                        )

                    )

                    : 0;

            restored.savedAt =

                source.savedAt || null;

            /* 保存已存在的舊版轉換紀錄 */

            if (source.previousVersionData) {

                restored.previousVersionData =
                    source.previousVersionData;

            } else if (!isCurrentVersion) {

                /* 包含舊版代理人資料及名稱 */

                restored.previousVersionData = {

                    version:
                        source.version || "1.0",

                    userName:

                        typeof source.userName === "string"

                            ? source.userName

                            : "",

                    responses:

                        JSON.parse(

                            JSON.stringify(oldResponses)

                        )

                };

            }

            return restored;

        }

        /* ========================================
           七、讀取本機紀錄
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

            let migrated = false;

            /* 尚無新版資料時讀取舊版暫存 */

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

                        "舊版未來準備資料讀取失敗。",

                        error

                    );

                    showStatus(

                        "先前的暫存紀錄無法讀取。",

                        true

                    );

                }

            }

            if (

                saved &&

                saved.version !== "2.0"

            ) {

                migrated = true;

            }

            data =
                restoreData(saved);

            currentQuestion =
                data.currentQuestion;

            pageCompleted =

                LifeStorage.getAll()[PAGE_KEY]
                    ?.completed === true;

            dirty =
                migrated;

        }

        /* ========================================
           八、建立完整文字紀錄

           供未來 P9 PDF 整合
        ======================================== */

        function buildResultText() {

            const lines = [

                "【我的未來準備手冊】",

                ""

            ];

            sections.forEach((section, index) => {

                const response =
                    data.responses[section.key];

                lines.push(

                    `${index + 1}. ${section.title}`

                );

                lines.push(

                    section.question

                );

                lines.push(

                    response.selected.length

                        ? response.selected.join("、")

                        : "尚未選擇"

                );

                if (
                    response.legacySelected.length
                ) {

                    lines.push(

                        "先前版本的選擇：" +

                        response.legacySelected.join("、")

                    );

                }

                if (response.note.trim()) {

                    lines.push(

                        "補充想法：" +

                        response.note

                    );

                }

                lines.push("");

            });

            return lines.join("\n");

        }

        /* ========================================
           九、共用資料暫存
        ======================================== */

        function getSaveData() {

            const saved = {

                version: "2.0",

                type: "futurePreparation",

                currentQuestion,

                responses:

                    JSON.parse(

                        JSON.stringify(data.responses)

                    ),

                resultText:
                    buildResultText(),

                savedAt:
                    new Date().toISOString()

            };

            if (data.previousVersionData) {

                saved.previousVersionData =
                    data.previousVersionData;

            }

            return saved;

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

            try {

                /* 沒有內容且尚未完成 */

                if (

                    !hasPersonalData() &&

                    !pageCompleted

                ) {

                    const existing =
                        LifeStorage.getAll()[PAGE_KEY];

                    if (existing) {

                        if (
                            !LifeStorage.clearPage(PAGE_KEY)
                        ) {

                            throw new Error(
                                "Clear failed"
                            );

                        }

                    }

                    dirty = false;

                    showStatus("");

                    return true;

                }

                /* 儲存個人紀錄 */

                const success =

                    LifeStorage.save(

                        PAGE_KEY,

                        getSaveData()

                    );

                if (!success) {

                    throw new Error(
                        "Save failed"
                    );

                }

                /* 更新全站探索進度 */

                const progressSaved =

                    pageCompleted

                        ? LifeStorage.complete(PAGE_KEY)

                        : LifeStorage.uncomplete(PAGE_KEY);

                if (!progressSaved) {

                    showStatus(

                        "紀錄已儲存，但探索進度更新失敗。",

                        true

                    );

                    return false;

                }

                /* 成功移轉後清除舊版暫存 */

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

                        "✓ 已暫存您的未來準備紀錄"

                    );

                }

                return true;

            } catch (error) {

                console.error(error);

                showStatus(

                    "暫存失敗，請檢查瀏覽器設定或儲存空間。",

                    true

                );

                return false;

            }

        }

        function scheduleSave() {

            dirty = true;

            clearTimeout(saveTimer);

            showStatus("");

            saveTimer = setTimeout(() => {

                saveData({

                    silent: true

                });

            }, 500);

        }

        /* ========================================
           十、六大主題導覽
        ======================================== */

        function renderTopics() {

            topicGrid.replaceChildren();

            sections.forEach((section, index) => {

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className =
                    "topic-card";

                button.setAttribute(

                    "aria-pressed",

                    String(
                        index === currentQuestion
                    )

                );

                button.classList.toggle(

                    "active",

                    index === currentQuestion

                );

                button.classList.toggle(

                    "has-answer",

                    hasAnswer(section)

                );

                /* 主題編號 */

                const number =
                    document.createElement("span");

                number.className =
                    "topic-number";

                number.textContent =

                    String(index + 1)
                        .padStart(2, "0");

                /* 主題圖示 */

                const icon =
                    document.createElement("span");

                icon.className =
                    "topic-icon";

                icon.textContent =
                    section.icon;

                icon.setAttribute(

                    "aria-hidden",

                    "true"

                );

                /* 主題名稱 */

                const title =
                    document.createElement("span");

                title.className =
                    "topic-name";

                title.textContent =
                    section.title;

                /* 填寫狀態 */

                const status =
                    document.createElement("span");

                status.className =
                    "topic-status";

                status.textContent =

                    hasAnswer(section)

                        ? "✓ 已留下想法"

                        : "點選探索";

                button.append(

                    number,

                    icon,

                    title,

                    status

                );

                button.addEventListener(

                    "click",

                    () => changeQuestion(index)

                );

                topicGrid.appendChild(button);

            });

        }

        /* 更新既有主題狀態，
           避免每次書寫都重建按鈕 */

        function updateTopicStatus() {

            const cards =
                topicGrid.querySelectorAll(
                    ".topic-card"
                );

            cards.forEach((card, index) => {

                const section =
                    sections[index];

                const answered =
                    hasAnswer(section);

                card.classList.toggle(

                    "has-answer",

                    answered

                );

                const status =
                    card.querySelector(
                        ".topic-status"
                    );

                status.textContent =

                    answered

                        ? "✓ 已留下想法"

                        : "點選探索";

            });

        }

        /* ========================================
           十一、切換探索主題
        ======================================== */

        function changeQuestion(index) {

            if (

                index < 0 ||

                index >= sections.length

            ) {

                return;

            }

            currentQuestion =
                index;

            data.currentQuestion =
                index;

            renderTopics();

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

            const section =
                getCurrentSection();

            const response =
                getCurrentResponse();

            questionNumber.textContent =

                `未來準備 ${currentQuestion + 1} / ${sections.length}`;

            questionIcon.textContent =
                section.icon;

            questionTopic.textContent =
                section.title;

            questionTitle.textContent =
                section.question;

            questionDescription.textContent =
                section.description;

            futureNote.placeholder =
                section.placeholder;

            futureNote.value =
                response.note;

            previousQuestionBtn.disabled =

                currentQuestion === 0;

            nextQuestionBtn.textContent =

                currentQuestion === sections.length - 1

                    ? "查看我的未來準備 →"

                    : "下一個主題 →";

            renderOptions();

        }

        /* ========================================
           十二、產生探索選項
        ======================================== */

        function renderOptions() {

            optionGrid.replaceChildren();

            const section =
                getCurrentSection();

            const response =
                getCurrentResponse();

            section.options.forEach((option, index) => {

                const label =
                    document.createElement("label");

                label.className =
                    "future-option";

                const input =
                    document.createElement("input");

                input.type = "checkbox";

                input.name =
                    section.key;

                input.id =

                    `${section.key}-option-${index}`;

                input.value =
                    option;

                input.checked =

                    response.selected.includes(option);

                label.classList.toggle(

                    "selected",

                    input.checked

                );

                const text =
                    document.createElement("span");

                text.textContent =
                    option;

                label.append(

                    input,

                    text

                );

                input.addEventListener(

                    "change",

                    () => {

                        updateSelection(

                            option,

                            input.checked

                        );

                    }

                );

                optionGrid.appendChild(label);

            });

        }

        /* ========================================
           十三、自由複選

           「目前還不確定」
           不與具體選擇同時存在
        ======================================== */

        function updateSelection(
            option,
            checked
        ) {

            const section =
                getCurrentSection();

            const response =
                getCurrentResponse();

            if (!checked) {

                response.selected =

                    response.selected.filter(

                        value => value !== option

                    );

            } else if (

                section.exclusive.includes(option)

            ) {

                /* 選擇尚未決定時，
                   清除本題其他具體選項 */

                response.selected = [option];

            } else {

                /* 選擇具體選項時，
                   移除尚未決定 */

                response.selected =

                    response.selected.filter(

                        value =>

                            !section.exclusive.includes(
                                value
                            )

                    );

                if (
                    !response.selected.includes(option)
                ) {

                    response.selected.push(option);

                }

            }

            refreshOptionSelection();

            updateAllResults();

            scheduleSave();

        }

        function refreshOptionSelection() {

            const response =
                getCurrentResponse();

            optionGrid
                .querySelectorAll(
                    'input[type="checkbox"]'
                )
                .forEach(input => {

                    input.checked =

                        response.selected.includes(
                            input.value
                        );

                    input.parentElement.classList.toggle(

                        "selected",

                        input.checked

                    );

                });

        }

        /* ========================================
           十四、個人準備進度
        ======================================== */

        function updateProgress() {

            const answeredCount =

                sections.filter(hasAnswer).length;

            const percent =

                answeredCount /

                sections.length *

                100;

            futureProgressText.textContent =

                `${answeredCount} / ${sections.length}`;

            futureProgressFill.style.width =

                `${percent}%`;

            futureProgressTrack.setAttribute(

                "aria-valuenow",

                String(answeredCount)

            );

        }

        /* ========================================
           十五、即時整理六大主題
        ======================================== */

        function renderSummary() {

            futureSummary.replaceChildren();

            sections.forEach((section, index) => {

                const response =
                    data.responses[section.key];

                const card =
                    document.createElement("article");

                card.className =
                    "summary-card";

                card.classList.toggle(

                    "has-answer",

                    hasAnswer(section)

                );

                const heading =
                    document.createElement("div");

                heading.className =
                    "summary-card-heading";

                const icon =
                    document.createElement("span");

                icon.className =
                    "summary-icon";

                icon.textContent =
                    section.icon;

                icon.setAttribute(

                    "aria-hidden",

                    "true"

                );

                const title =
                    document.createElement("h3");

                title.className =
                    "summary-title";

                title.textContent =
                    section.title;

                const edit =
                    document.createElement("button");

                edit.type = "button";

                edit.className =
                    "summary-edit-btn";

                edit.textContent =
                    "編輯";

                edit.setAttribute(

                    "aria-label",

                    `編輯${section.title}`

                );

                edit.addEventListener(

                    "click",

                    () => changeQuestion(index)

                );

                heading.append(

                    icon,

                    title,

                    edit

                );

                card.appendChild(heading);

                /* 顯示本題的所有選擇 */

                if (response.selected.length) {

                    const optionList =
                        document.createElement("div");

                    optionList.className =
                        "summary-options";

                    response.selected.forEach(value => {

                        const tag =
                            document.createElement("span");

                        tag.className =
                            "summary-tag";

                        tag.textContent =
                            value;

                        optionList.appendChild(tag);

                    });

                    card.appendChild(optionList);

                }

                /* 顯示先前版本未能轉換的選項 */

                if (response.legacySelected.length) {

                    const legacy =
                        document.createElement("p");

                    legacy.className =
                        "summary-note";

                    legacy.textContent =

                        "先前版本的選擇：" +

                        response.legacySelected.join("、");

                    card.appendChild(legacy);

                }

                /* 完整顯示自由書寫內容 */

                if (response.note.trim()) {

                    const note =
                        document.createElement("p");

                    note.className =
                        "summary-note";

                    note.textContent =
                        response.note;

                    card.appendChild(note);

                }

                /* 尚未作答時保留簡單提示 */

                if (!hasAnswer(section)) {

                    const empty =
                        document.createElement("p");

                    empty.className =
                        "summary-empty";

                    empty.textContent =
                        "尚未留下想法";

                    card.appendChild(empty);

                }

                futureSummary.appendChild(card);

            });

        }

        function updateAllResults() {

            updateProgress();

            updateTopicStatus();

            renderSummary();

        }

        /* ========================================
           十六、清除本頁紀錄

           不影響其他頁面的生命探索
        ======================================== */

        function clearAll() {

            const confirmed =
                window.confirm(

                    "確定要清除本頁的所有未來準備紀錄嗎？此操作不會清除其他頁面的紀錄。"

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

                console.error(error);

                showStatus(

                    "清除紀錄失敗，請檢查瀏覽器設定。",

                    true

                );

                return;

            }

            data =
                createEmptyData();

            currentQuestion = 0;

            pageCompleted = false;

            dirty = false;

            renderTopics();

            renderQuestion();

            updateAllResults();

            showStatus("");

        }

        /* ========================================
           十七、自由書寫

           即時更新
           自動暫存
        ======================================== */

        futureNote.addEventListener(

            "input",

            () => {

                const response =
                    getCurrentResponse();

                response.note =
                    futureNote.value;

                updateAllResults();

                scheduleSave();

            }

        );

        /* ========================================
           十八、主題導覽按鈕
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

                    currentQuestion < sections.length - 1

                ) {

                    changeQuestion(

                        currentQuestion + 1

                    );

                } else {

                    saveData({

                        silent: true

                    });

                    $("futureResult")
                        .scrollIntoView({

                            behavior: "auto",

                            block: "nearest"

                        });

                }

            }

        );

        /* 手動暫存 */

        saveBtn.addEventListener(

            "click",

            () => saveData()

        );

        /* 清除重填 */

        clearAllBtn.addEventListener(

            "click",

            clearAll

        );

        /* ========================================
           十九、上一站及下一站

           下一站自動完成 P7
           不強迫回答所有問題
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
           二十、離開頁面前自動暫存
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

        /* 從瀏覽器上一頁返回時
           重新讀取目前暫存 */

        window.addEventListener(

            "pageshow",

            event => {

                if (

                    event.persisted &&

                    !dirty

                ) {

                    loadData();

                    renderTopics();

                    renderQuestion();

                    updateAllResults();

                    if (dirty) {

                        saveData({

                            silent: true

                        });

                    }

                }

            }

        );

        /* ========================================
           二十一、初始化所有內容
        ======================================== */

        loadData();

        renderTopics();

        renderQuestion();

        updateAllResults();

        /* 儲存轉換後的舊版資料 */

        if (dirty) {

            saveData({

                silent: true

            });

        }

    }

    /* 等待 HTML 完成載入 */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();
