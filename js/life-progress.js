
/* ========================================
   生命樹旅程｜全站探索進度系統
   life-progress.js
======================================== */

(function () {

    "use strict";

    function updateProgress() {

        /* 確認暫存系統已載入 */

        if (!window.LifeStorage) return;

        /* 找到進度條的位置 */

        const container = document.getElementById(
            "life-progress"
        );

        if (!container) return;

        /* 取得目前探索進度 */

        const progress = LifeStorage.getProgress();

        /* 顯示進度條 */

        container.innerHTML = `

            <div class="progress-label">

                <span>
                    我的生命樹探索進度
                </span>

                <span>
                    ${progress.completed} /
                    ${progress.total}
                </span>

            </div>

            <div class="progress-track"
                 role="progressbar"
                 aria-label="生命樹探索進度"
                 aria-valuemin="0"
                 aria-valuemax="100"
                 aria-valuenow="${progress.percent}">

                <div class="progress-fill"
                     style="width:${progress.percent}%">

                </div>

            </div>

        `;

    }

    /* 網頁載入時更新 */

    document.addEventListener(

        "DOMContentLoaded",
        updateProgress

    );

    /* 資料儲存後更新 */

    window.addEventListener(

        "lifeTreeUpdated",
        updateProgress

    );

    /* 其他分頁修改資料後更新 */

    window.addEventListener(

        "storage",
        updateProgress

    );

    /* 返回網頁時更新 */

    window.addEventListener(

        "pageshow",
        updateProgress

    );

})();
