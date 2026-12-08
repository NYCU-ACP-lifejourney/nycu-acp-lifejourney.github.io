/* ========================================
   首頁｜生命旅程中的決策輔助網

   1. 首頁圖片輪播
   2. 自動播放
   3. 左右切換
   4. 輪播頁數
======================================== */

(function () {

    "use strict";

    /* ========================================
       一、初始化首頁輪播
    ======================================== */

    function initSwiper() {

        const swiperElement =
            document.querySelector(".mySwiper");

        if (!swiperElement) {

            return;

        }

        /* 避免重複初始化 */

        if (swiperElement.swiper) {

            return;

        }

        /* ========================================
           若 Swiper 套件載入失敗
           仍保留第一張主視覺圖片
        ======================================== */

        if (typeof window.Swiper !== "function") {

            console.warn(
                "Swiper 尚未載入，將顯示第一張主視覺。"
            );

            const slides =
                swiperElement.querySelectorAll(
                    ".swiper-slide"
                );

            slides.forEach((slide, index) => {

                if (index !== 0) {

                    slide.style.display = "none";

                }

            });

            swiperElement.querySelectorAll(

                ".swiper-button-next, " +
                ".swiper-button-prev, " +
                ".swiper-pagination"

            ).forEach(element => {

                element.style.display = "none";

            });

            return;

        }

        /* ========================================
           尊重使用者的減少動畫設定
        ======================================== */

        const reducedMotion =

            window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;

        /* ========================================
           二、Swiper 輪播設定
        ======================================== */

        new Swiper(swiperElement, {

            /* 保留原本輪播切換速度 */

            speed: reducedMotion ? 0 : 2000,

            spaceBetween: 0,

            centeredSlides: true,

            slidesPerView: 1,

            /* 循環播放 */

            loop: true,

            /* 自動輪播 */

            autoplay: reducedMotion

                ? false

                : {

                    delay: 2500,

                    disableOnInteraction: false,

                    pauseOnMouseEnter: true

                },

            /* 輪播頁數 */

            pagination: {

                el: ".swiper-pagination",

                clickable: true

            },

            /* 左右切換箭頭 */

            navigation: {

                nextEl: ".swiper-button-next",

                prevEl: ".swiper-button-prev"

            },

            /* 鍵盤左右鍵操作 */

            keyboard: {

                enabled: true,

                onlyInViewport: true

            },

            /* 無障礙操作說明 */

            a11y: {

                enabled: true,

                prevSlideMessage: "上一張主視覺",

                nextSlideMessage: "下一張主視覺",

                paginationBulletMessage:

                    "切換至第 {{index}} 張主視覺"

            }

        });

    }

    /* ========================================
       三、頁面初始化
    ======================================== */

    function initPage() {

        initSwiper();

    }

    /* 等待 HTML 載入完成 */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();