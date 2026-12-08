
/* ========================================
   P6｜聽聽生命故事

   公開故事：研究團隊人工更新
   個人紀錄：LifeStorage
   PDF 整合：P9

   本頁不會自動上傳個人填答資料
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p6";

    /* ========================================
       一、ACP 生命故事牆

       僅放入已取得公開分享同意，
       並完成去識別化處理的生命故事。
    ======================================== */

    const defaultStories = [

        {
            reason: "當我意識到自己漸漸變老...",
            nickname: "阿月",
            text: "六十歲開始就開始在準備自己的遺囑、準備很多的事情，我那天傳預立醫療決定書給我家人的時候，我跟他們講說：人生齁！活得好，不要活得很糟糕。我不希望說以後造成任何的困擾。我覺得很好我已經很滿足了，什麼時候生命終結都沒關係。",
            profile: "63歲，母親"
        },

        {
            reason: "當我得知這輩子不結婚",
            nickname: "小瑗",
            text: "從我知道我不結婚之後，我就覺得說那如果有一天我要走了，我沒有用的東西都可以捐出去，大體和器官我都簽了。",
            profile: "53歲，女性"
        },

        {
            reason: "不想把決策交由兒子",
            nickname: "燦燦",
            text: "我不想給我兒子做決定了，因為我爸是癌症去世的，因為我做了一些錯誤的決定，我媽媽有簽不要急救，結果我當初簽一定要急救，害了他臥床3年。我不想要讓我兒子決定，可能會讓他一直在後悔中。",
            profile: "53歲，病友"
        },

        {
            reason: "順其自然，讓生命自然流逝",
            nickname: "小文",
            text: "我是佛教徒，對我而言輪迴、來世等於換個身體、換個車子這樣子而已，所以我能夠更去接受我不用急救，不用硬去維持生命，我只是差一口氣在這樣子",
            profile: "50歲，女兒"
        },

        {
            reason: "練習決策",
            nickname: "萊萊",
            text: "我陪著媽媽一起來ACP，我聽完以後很認同也覺得我想要做這件事情！雖然未來不確定會怎麼樣人生還長，但我至少先練習幫自己做決策，未來的事情以後再說。",
            profile: "23歲，大學生"
        }

    ];

    /* ========================================
       二、頁面初始化
    ======================================== */

    function initPage() {

        const storyGrid =
            document.getElementById("storyGrid");

        const form =
            document.getElementById("lifeStoryForm");

        const nicknameInput =
            document.getElementById("storyNickname");

        const reasonInput =
            document.getElementById("storyReason");

        const reflectionInput =
            document.getElementById("storyReflection");

        const reasonCount =
            document.getElementById("reasonCount");

        const reflectionCount =
            document.getElementById("reflectionCount");

        const consentRadios =
            document.querySelectorAll(
                'input[name="shareConsent"]'
            );

        const clearBtn =
            document.getElementById("clearStoryBtn");

        const statusBox =
            document.getElementById("storySaveStatus");

        const previousBtn =
            document.getElementById("previousStoryBtn");

        const nextBtn =
            document.getElementById("nextStoryBtn");

        let saveTimer = null;
        let dirty = false;

        /* 由下一站按鈕控制完成狀態 */

        let pageCompleted = false;

        /* ========================================
           三、呈現生命故事牆
        ======================================== */

        function renderStories() {

            if (!storyGrid) {
                return;
            }

            storyGrid.replaceChildren();

            if (defaultStories.length === 0) {

                const emptyMessage =
                    document.createElement("div");

                emptyMessage.className =
                    "empty-story";

                emptyMessage.textContent =
                    "研究團隊將陸續整理並更新生命故事，邀請您日後再次回來閱讀。";

                storyGrid.appendChild(emptyMessage);

                return;

            }

            defaultStories.forEach(function (story) {

                if (!story ||
                    typeof story !== "object") {

                    return;

                }

                const card =
                    document.createElement("article");

                card.className = "story-card";

                const content =
                    document.createElement("div");

                /* 思索預立醫療的原因 */

                if (story.reason) {

                    const reason =
                        document.createElement("div");

                    reason.className =
                        "story-reason";

                    reason.textContent =
                        String(story.reason);

                    content.appendChild(reason);

                }

                /* 故事內容 */

                const text =
                    document.createElement("div");

                text.className = "story-text";

                text.textContent =
                    String(
                        story.text ||
                        story.reflection ||
                        ""
                    );

                content.appendChild(text);

                card.appendChild(content);

                /* 暱稱與身分 */

                const footer =
                    document.createElement("div");

                footer.className =
                    "story-footer";

                const author =
                    document.createElement("span");

                const nickname =
                    String(
                        story.nickname || "匿名"
                    );

                const profile =
                    String(
                        story.profile ||
                        story.createdAt ||
                        ""
                    );

                author.textContent = profile

                    ? nickname + "｜" + profile

                    : nickname;

                footer.appendChild(author);

                card.appendChild(footer);

                storyGrid.appendChild(card);

            });

        }

        renderStories();

        /* 確認表單元素存在 */

        if (
            !form ||
            !nicknameInput ||
            !reasonInput ||
            !reflectionInput ||
            !statusBox
        ) {

            console.error(
                "P6 個人生命故事表單未完整載入。"
            );

            return;

        }

        /* ========================================
           四、暫存狀態
        ======================================== */

        function showStatus(
            message,
            isError = false
        ) {

            statusBox.textContent = message;

            statusBox.classList.toggle(
                "is-error",
                isError
            );

        }

        /* ========================================
           五、即時字數計算
        ======================================== */

        function updateCharacterCount() {

            if (reasonCount) {

                reasonCount.textContent =
                    reasonInput.value.length;

            }

            if (reflectionCount) {

                reflectionCount.textContent =
                    reflectionInput.value.length;

            }

        }

        /* ========================================
           六、取得公開分享意願

           yes  = 願意公開
           no   = 不願意公開
           null = 尚未選擇
        ======================================== */

        function getShareConsent() {

            const selected =
                document.querySelector(
                    'input[name="shareConsent"]:checked'
                );

            if (!selected) {
                return null;
            }

            if (
                selected.value === "yes" ||
                selected.value === "no"
            ) {

                return selected.value;

            }

            return null;

        }

        /* ========================================
           七、取得個人填寫紀錄

           供未來 P9 PDF 整合使用
        ======================================== */

        function collectStoryData() {

            return {

                version: "1.0",

                nickname:
                    nicknameInput.value.trim(),

                reason:
                    reasonInput.value.trim(),

                reflection:
                    reflectionInput.value.trim(),

                shareConsent:
                    getShareConsent(),

                savedAt:
                    new Date().toISOString()

            };

        }

        /* 確認是否具有填寫資料 */

        function hasStoryData(data) {

            return Boolean(

                data.nickname ||

                data.reason ||

                data.reflection ||

                data.shareConsent !== null

            );

        }

        /* ========================================
           八、個人生命故事暫存
        ======================================== */

        function saveStory(options = {}) {

            const silent =
                options.silent === true;

            clearTimeout(saveTimer);

            if (!window.LifeStorage) {

                if (!silent) {

                    showStatus(
                        "暫存系統尚未載入，請重新整理網頁。",
                        true
                    );

                }

                return false;

            }

            const data =
                collectStoryData();

            /* 沒有內容、也尚未完成本頁 */

            if (
                !hasStoryData(data) &&
                !pageCompleted
            ) {

                const allData =
                    LifeStorage.getAll();

                if (
                    Object.prototype.hasOwnProperty.call(
                        allData,
                        PAGE_KEY
                    )
                ) {

                    const cleared =
                        LifeStorage.clearPage(PAGE_KEY);

                    if (!cleared) {

                        if (!silent) {

                            showStatus(
                                "清除紀錄失敗，請檢查瀏覽器設定。",
                                true
                            );

                        }

                        return false;

                    }

                }

                dirty = false;

                /* 不顯示沒有紀錄的提示 */

                showStatus("");

                return true;

            }

            /* 儲存個人生命故事 */

            const saved =
                LifeStorage.save(
                    PAGE_KEY,
                    data
                );

            if (!saved) {

                if (!silent) {

                    showStatus(
                        "暫存失敗，建議先自行複製文字備份。",
                        true
                    );

                }

                return false;

            }

            /* 同步探索進度 */

            const progressSaved = pageCompleted

                ? LifeStorage.complete(PAGE_KEY)

                : LifeStorage.uncomplete(PAGE_KEY);

            if (!progressSaved) {

                if (!silent) {

                    showStatus(
                        "個人紀錄已暫存，但探索進度更新失敗。",
                        true
                    );

                }

                return false;

            }

            dirty = false;

            /* 只在有填寫內容時顯示成功提示 */

            if (!silent && hasStoryData(data)) {

                showStatus(
                    "✓ 已暫存您的生命故事"
                );

            } else if (!silent) {

                showStatus("");

            }

            return true;

        }

        /* ========================================
           九、恢復之前的個人紀錄
        ======================================== */

        function loadStory() {

            clearTimeout(saveTimer);

            if (!window.LifeStorage) {

                showStatus(
                    "暫存系統尚未載入，請確認共用 JS 檔案。",
                    true
                );

                updateCharacterCount();

                return;

            }

            const savedData =
                LifeStorage.load(PAGE_KEY);

            const allData =
                LifeStorage.getAll();

            /* 恢復表單初始狀態 */

            form.reset();

            nicknameInput.value = "";
            reasonInput.value = "";
            reflectionInput.value = "";

            consentRadios.forEach(
                function (radio) {

                    radio.checked = false;

                }
            );

            /* 恢復個人紀錄 */

            if (
                savedData &&
                typeof savedData === "object"
            ) {

                nicknameInput.value =
                    String(
                        savedData.nickname || ""
                    ).slice(0, 30);

                reasonInput.value =
                    String(
                        savedData.reason || ""
                    ).slice(0, 1000);

                reflectionInput.value =
                    String(
                        savedData.reflection || ""
                    ).slice(0, 1500);

                consentRadios.forEach(
                    function (radio) {

                        radio.checked =
                            radio.value ===
                            savedData.shareConsent;

                    }
                );

            }

            /* 恢復先前的探索進度 */

            pageCompleted =
                allData[PAGE_KEY]?.completed === true;

            dirty = false;

            updateCharacterCount();

            /* 返回網頁時不顯示多餘提示 */

            showStatus("");

        }

        /* ========================================
           十、自動暫存

           停止輸入 500ms 後儲存
        ======================================== */

        function scheduleSave() {

            dirty = true;

            clearTimeout(saveTimer);

            updateCharacterCount();

            saveTimer = setTimeout(

                function () {

                    saveStory({
                        silent: true
                    });

                },

                500

            );

            /* 移除舊的儲存狀態 */

            showStatus("");

        }

        nicknameInput.addEventListener(
            "input",
            scheduleSave
        );

        reasonInput.addEventListener(
            "input",
            scheduleSave
        );

        reflectionInput.addEventListener(
            "input",
            scheduleSave
        );

        /* ========================================
           十一、公開意願變更
        ======================================== */

        consentRadios.forEach(

            function (radio) {

                radio.addEventListener(

                    "change",

                    function () {

                        dirty = true;

                        saveStory({
                            silent: true
                        });

                        showStatus("");

                    }

                );

            }

        );

        /* ========================================
           十二、手動暫存
        ======================================== */

        form.addEventListener(

            "submit",

            function (event) {

                event.preventDefault();

                saveStory();

            }

        );

        /* ========================================
           十三、清除本頁個人紀錄

           不影響其他頁面，
           也不影響公開生命故事牆。
        ======================================== */

        if (clearBtn) {

            clearBtn.addEventListener(

                "click",

                function () {

                    const confirmed =
                        window.confirm(
                            "確定要清除本頁的個人生命故事及公開分享意願嗎？"
                        );

                    if (!confirmed) {
                        return;
                    }

                    clearTimeout(saveTimer);

                    if (!window.LifeStorage) {

                        showStatus(
                            "暫存系統尚未載入，無法確認紀錄已清除。",
                            true
                        );

                        return;

                    }

                    const cleared =
                        LifeStorage.clearPage(PAGE_KEY);

                    if (!cleared) {

                        showStatus(
                            "清除紀錄失敗，請檢查瀏覽器設定。",
                            true
                        );

                        return;

                    }

                    form.reset();

                    nicknameInput.value = "";
                    reasonInput.value = "";
                    reflectionInput.value = "";

                    consentRadios.forEach(

                        function (radio) {

                            radio.checked = false;

                        }

                    );

                    pageCompleted = false;

                    dirty = false;

                    updateCharacterCount();

                    showStatus("");

                }

            );

        }

        /* ========================================
           十四、上一站與下一站
        ======================================== */

        function handleNavigation(event) {

            /* 保留瀏覽器原本的新分頁操作 */

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {

                if (dirty) {
                    saveStory();
                }

                return;

            }

            event.preventDefault();

            const destination =
                event.currentTarget.href;

            const previousCompleted =
                pageCompleted;

            /* 下一站：自動完成本頁探索 */

            if (
                event.currentTarget.id ===
                "nextStoryBtn"
            ) {

                pageCompleted = true;

                dirty = true;

            }

            /* 儲存後前往下一站 */

            const saved =
                saveStory({
                    silent: true
                });

            if (!saved) {

                const continueAnyway =
                    window.confirm(
                        "個人紀錄暫存未完成，是否仍要離開本頁？"
                    );

                if (!continueAnyway) {

                    pageCompleted =
                        previousCompleted;

                    showStatus(
                        "暫存未完成，請再次嘗試儲存。",
                        true
                    );

                    return;

                }

                /* 使用者選擇不再重試 */

                dirty = false;

                clearTimeout(saveTimer);

            }

            window.location.href =
                destination;

        }

        if (previousBtn) {

            previousBtn.addEventListener(
                "click",
                handleNavigation
            );

        }

        if (nextBtn) {

            nextBtn.addEventListener(
                "click",
                handleNavigation
            );

        }

        /* ========================================
           十五、離開網頁前儲存
        ======================================== */

        window.addEventListener(

            "pagehide",

            function () {

                if (dirty) {

                    saveStory({
                        silent: true
                    });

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

                    saveStory({
                        silent: true
                    });

                }

            }

        );

        /* ========================================
           十六、從其他頁面返回時
        ======================================== */

        window.addEventListener(

            "pageshow",

            function (event) {

                if (event.persisted && !dirty) {

                    loadStory();

                }

            }

        );

        /* 初始化 */

        loadStory();

    }

    /* 等待 HTML 與共用 JS 載入完成 */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initPage
        );

    } else {

        initPage();

    }

})();
