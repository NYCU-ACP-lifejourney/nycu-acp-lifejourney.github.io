/* ========================================
   P2｜想想醫療選擇

   醫療器材詳細圖片
   醫療效益與挑戰
   圖片放大及還原
   全站探索進度
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p2";

    /* ========================================
       一、四種醫療器材詳細資料
    ======================================== */

    const devices = {

        aed: {

            category: "心臟功能支持",

            title: "心肺復甦術（CPR）與 AED",

            image: "images/CPRR.png",

            alt: "心肺復甦術與心臟電擊處置示意圖",

            benefit:
                "當心跳停止時，心肺復甦術可以暫時協助維持血液循環。AED 能辨識適合電擊的異常心律並提供電擊，增加恢復自主循環與存活的機會。",

            challenge:
                "急救可能造成肋骨骨折或其他身體傷害。即使恢復心跳，也不一定能恢復原本的意識與身體功能。"

        },

        respirator: {

            category: "肺臟功能支持",

            title: "呼吸器",

            image: "images/FIO.png",

            alt: "呼吸器使用方式與氧氣濃度示意圖",

            benefit:
                "當自主呼吸不足時，呼吸器可以協助空氣進出肺部及氣體交換，支持呼吸功能，讓部分病人有機會等待身體恢復。",

            challenge:
                "部分病人可能需要氣管插管或氣切，影響說話及進食，也可能需要長期依靠呼吸器維持生命。"

        },

        hd: {

            category: "腎臟功能支持",

            title: "血液透析",

            image: "images/HDD.png",

            alt: "血液透析治療及管路操作示意圖",

            benefit:
                "當腎臟功能不足時，血液透析可以協助移除多餘的水分與代謝廢物，並調節部分電解質，維持身體內部平衡。",

            challenge:
                "可能需要長期規律接受治療，改變日常生活安排，也可能出現血壓下降、疲倦或其他身體不適。"

        },

        nutrition: {

            category: "營養與水分支持",

            title: "人工營養及流體餵養",

            image: "images/NGG.png",

            alt: "鼻胃管及管灌餵養示意圖",

            benefit:
                "當無法由口攝取足夠營養或水分時，可以透過鼻胃管、其他腸道管路或適當的靜脈途徑，提供營養或水分支持。",

            challenge:
                "不同餵養方式可能伴隨管路不適、吸入、感染或體液過多等風險。在生命末期的效益仍需依個別病況評估。"

        }

    };

    /* ========================================
       二、頁面初始化
    ======================================== */

    function initPage() {

        const $ = id =>
            document.getElementById(id);

        const deviceCards =
            document.querySelectorAll(".device-card");

        const deviceDialog =
            $("deviceDialog");

        const dialogCategory =
            $("dialogCategory");

        const dialogTitle =
            $("dialogTitle");

        const dialogImage =
            $("dialogImage");

        const dialogBenefit =
            $("dialogBenefit");

        const dialogChallenge =
            $("dialogChallenge");

        const dialogImageScroll =
            $("dialogImageScroll");

        const imageZoomBtn =
            $("imageZoomBtn");

        const closeDialogBtn =
            $("closeDialogBtn");

        const finishReadingBtn =
            $("finishReadingBtn");

        const nextPageBtn =
            $("nextPageBtn");

        let currentDeviceButton = null;

        /* ========================================
           三、開啟醫療器材詳細介紹
        ======================================== */

        function openDevice(key, button) {

            const device = devices[key];

            if (!device) return;

            currentDeviceButton = button;

            dialogCategory.textContent =
                device.category;

            dialogTitle.textContent =
                device.title;

            dialogImage.src =
                device.image;

            dialogImage.alt =
                device.alt;

            dialogBenefit.textContent =
                device.benefit;

            dialogChallenge.textContent =
                device.challenge;

            resetImageZoom();

            /* 開啟醫療器材視窗 */

            if (
                typeof deviceDialog.showModal === "function"
            ) {

                if (!deviceDialog.open) {

                    deviceDialog.showModal();

                }

                deviceDialog.scrollTop = 0;

            } else {

                /* 舊版瀏覽器仍可開啟原始圖片 */

                window.open(
                    device.image,
                    "_blank",
                    "noopener,noreferrer"
                );

            }

        }

        /* ========================================
           四、關閉視窗
        ======================================== */

        function closeDevice() {

            if (deviceDialog.open) {

                deviceDialog.close();

            }

        }

        /* ========================================
           五、圖片還原
        ======================================== */

        function resetImageZoom() {

            dialogImageScroll.classList.remove(
                "zoomed"
            );

            dialogImageScroll.scrollLeft = 0;

            dialogImageScroll.scrollTop = 0;

            imageZoomBtn.textContent =
                "放大圖片 ＋";

            imageZoomBtn.setAttribute(
                "aria-pressed",
                "false"
            );

        }

        /* ========================================
           六、圖片放大與還原
        ======================================== */

        imageZoomBtn.addEventListener(
            "click",
            () => {

                const zoomed =
                    dialogImageScroll.classList.toggle(
                        "zoomed"
                    );

                imageZoomBtn.textContent =

                    zoomed
                        ? "還原圖片 −"
                        : "放大圖片 ＋";

                imageZoomBtn.setAttribute(
                    "aria-pressed",
                    String(zoomed)
                );

                if (!zoomed) {

                    dialogImageScroll.scrollLeft = 0;

                    dialogImageScroll.scrollTop = 0;

                }

            }
        );

        /* ========================================
           七、四種醫療器材點擊事件
        ======================================== */

        deviceCards.forEach(card => {

            card.addEventListener(
                "click",
                () => {

                    openDevice(
                        card.dataset.device,
                        card
                    );

                }
            );

        });

        /* 關閉按鈕 */

        closeDialogBtn.addEventListener(
            "click",
            closeDevice
        );

        finishReadingBtn.addEventListener(
            "click",
            closeDevice
        );

        /* ========================================
           八、點擊視窗外側關閉
        ======================================== */

        deviceDialog.addEventListener(
            "click",
            event => {

                if (event.target !== deviceDialog) {

                    return;

                }

                const rect =
                    deviceDialog.getBoundingClientRect();

                const outside =

                    event.clientX < rect.left ||

                    event.clientX > rect.right ||

                    event.clientY < rect.top ||

                    event.clientY > rect.bottom;

                if (outside) {

                    closeDevice();

                }

            }
        );

        /* 關閉後還原圖片及鍵盤焦點 */

        deviceDialog.addEventListener(
            "close",
            () => {

                resetImageZoom();

                if (currentDeviceButton) {

                    currentDeviceButton.focus({

                        preventScroll: true

                    });

                }

            }
        );

        /* ========================================
           九、下一站

           僅更新全站探索進度
           不新增個人問卷或反思紀錄
        ======================================== */

        nextPageBtn.addEventListener(
            "click",
            event => {

                let completed = false;

                try {

                    if (window.LifeStorage) {

                        completed =
                            LifeStorage.complete(PAGE_KEY)
                            === true;

                    }

                } catch (error) {

                    console.warn(
                        "無法更新探索進度。",
                        error
                    );

                }

                if (!completed) {

                    const continueAnyway =
                        window.confirm(

                            "目前無法更新探索進度，是否繼續前往下一站？"

                        );

                    if (!continueAnyway) {

                        event.preventDefault();

                    }

                }

            }
        );

    }

    /* ========================================
       十、等待 HTML 載入
    ======================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initPage
        );

    } else {

        initPage();

    }

})();