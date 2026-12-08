
/* ========================================
   生命樹旅程｜全站資料暫存系統
   life-storage.js
======================================== */

(function () {

    "use strict";

    const STORAGE_KEY = "lifeTreeJourney_v2";

    /* 讀取所有資料 */

    function read() {

        try {

            const raw = localStorage.getItem(STORAGE_KEY);

            if (!raw) return {};

            const data = JSON.parse(raw);

            return data && typeof data === "object"
                && !Array.isArray(data) ? data : {};

        } catch (error) {

            console.warn("無法讀取生命樹紀錄", error);

            return {};

        }

    }

    /* 寫入資料 */

    function write(data) {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(data)
            );

            window.dispatchEvent(
                new Event("lifeTreeUpdated")
            );

            return true;

        } catch (error) {

            console.warn("生命樹紀錄儲存失敗", error);

            return false;

        }

    }

    /* 儲存指定頁面 */

    function save(page, content) {

        const data = read();

        data[page] = {

            content: content,

            completed: data[page]?.completed === true,

            updatedAt: new Date().toISOString()

        };

        return write(data);

    }

    /* 讀取指定頁面 */

    function load(page) {

        const data = read();

        return data[page]?.content ?? null;

    }

    /* 標記頁面已完成 */

    function complete(page) {

        const data = read();

        data[page] = {

            content: data[page]?.content ?? null,

            completed: true,

            updatedAt: new Date().toISOString()

        };

        return write(data);

    }

    /* 取消完成標記 */

    function uncomplete(page) {

        const data = read();

        if (data[page]) {

            data[page].completed = false;

        }

        return write(data);

    }

    /* 取得所有生命旅程紀錄 */

    function getAll() {

        return read();

    }

    /* 清除指定頁面的紀錄 */

    function clearPage(page) {

        const data = read();

        delete data[page];

        return write(data);

    }

    /* 清除所有生命旅程紀錄 */

    function clearAll() {

        try {

            localStorage.removeItem(STORAGE_KEY);

            window.dispatchEvent(
                new Event("lifeTreeUpdated")
            );

            return true;

        } catch (error) {

            console.warn("清除紀錄失敗", error);

            return false;

        }

    }

    /* 計算生命樹探索進度 */

    function getProgress() {

        const pages = [

            "p3",
            "p5",
            "p6",
            "p4",
            "p7",
            "p2"

        ];

        const data = read();

        const completed = pages.filter(

            page => data[page]?.completed === true

        ).length;

        return {

            completed: completed,

            total: pages.length,

            percent: Math.round(
                completed / pages.length * 100
            )

        };

    }

    /* 提供全站共同使用 */

    window.LifeStorage = {

        save,
        load,
        complete,
        uncomplete,
        getAll,
        clearPage,
        clearAll,
        getProgress

    };

})();
