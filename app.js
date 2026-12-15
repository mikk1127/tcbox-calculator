"use strict";

const $ = id => document.getElementById(id);

const form = $("calculator");

const inputIds = [
    "quantity",
    "price",
    "rate",
    "cardFee",
    "weight",
    "freight",
    "salesTax",
    "foreignShipping",
    "localShipping",
    "importFee",
    "agentPrice",
    "agentShipping",
    "agentOther"
];

const number = id => Number($(id).value);

const twd = value =>
    "NT$ " + Math.round(value).toLocaleString("en-US");

const usd = value =>
    "US$ " + value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

function display(id, value) {
    $(id).textContent = value;
}

function validateInputs() {
    return inputIds.every(id => {
        const input = $(id);

        return input.value.trim() !== "" &&
               Number.isFinite(Number(input.value)) &&
               input.validity.valid;
    });
}

function showError() {
    $("errorMessage").hidden = false;
    $("results").hidden = true;
}

function calculate() {

    // 驗證輸入資料

    if (!validateInputs()) {
        showError();
        return;
    }

    // 基本參數

    const quantity = number("quantity");

    const price = number("price");
    const rate = number("rate");
    const cardFeeRate = number("cardFee") / 100;
    const salesTaxRate = number("salesTax") / 100;

    const weight = number("weight");
    const freightRate = number("freight");

    const foreignShipping = number("foreignShipping");
    const localShipping = number("localShipping");
    const importFee = number("importFee");

    const agentPrice = number("agentPrice");
    const agentShipping = number("agentShipping");
    const agentOther = number("agentOther");

    // 海外自購成本

    const productTotalUSD = price * quantity;

    const salesTaxUSD =
        productTotalUSD * salesTaxRate;

    const checkoutUSD =
        productTotalUSD +
        salesTaxUSD +
        foreignShipping;

    const checkoutTWD =
        checkoutUSD * rate;

    const cardFeeTWD =
        checkoutTWD * cardFeeRate;

    const freightTWD =
        weight * freightRate;

    const selfOther =
        localShipping + importFee;

    const selfTotal =
        checkoutTWD +
        cardFeeTWD +
        freightTWD +
        selfOther;

    const selfAverage =
        selfTotal / quantity;

    // 委託代購成本

    const agentProductTotal =
        agentPrice * quantity;

    const agentExtra =
        agentShipping + agentOther;

    const agentTotal =
        agentProductTotal + agentExtra;

    const agentAverage =
        agentTotal / quantity;

    // 成本比較

    const difference =
        Math.abs(selfTotal - agentTotal);

    const maxCost =
        Math.max(selfTotal, agentTotal);

    const savingRate =
        maxCost > 0
            ? difference / maxCost * 100
            : 0;

    const averageDifference =
        difference / quantity;

    // 代購單盒平衡報價

    const breakEven =
        (selfTotal - agentExtra) / quantity;

    if (![selfTotal, agentTotal, difference,
          breakEven].every(Number.isFinite)) {
        showError();
        return;
    }

    $("errorMessage").hidden = true;
    $("results").hidden = false;

    // 判斷較便宜的購買方式
    // 以小數點後兩位作為比較精度

    const selfCents = Math.round(selfTotal * 100);
    const agentCents = Math.round(agentTotal * 100);

    const selfCheaper = selfCents < agentCents;
    const agentCheaper = agentCents < selfCents;

    let winner = "兩者成本相同";

    if (selfCheaper) {
        winner = "海外自購較便宜";
    } else if (agentCheaper) {
        winner = "委託代購較便宜";
    }

    // 更新總成本

    display("selfTotal", twd(selfTotal));
    display("agentTotal", twd(agentTotal));

    display("selfAverage",
        "單盒 " + twd(selfAverage));

    display("agentAverage",
        "單盒 " + twd(agentAverage));

    // 更新比較結果

    display("winner", winner);
    display("difference", twd(difference));

    display("savingRate",
        "節省比例 " + savingRate.toFixed(2) + "%");

    display("breakEven",
        breakEven < 0
            ? "無可行的非負報價"
            : twd(breakEven));

    display("averageDifference",
        "平均每盒價差 " + twd(averageDifference));

    // 更新結果卡片樣式

    $("selfBox").classList.toggle(
        "cheaper", selfCheaper
    );

    $("agentBox").classList.toggle(
        "cheaper", agentCheaper
    );

    // 更新成本比較長條圖

    $("selfBar").style.width =
        (maxCost > 0
            ? selfTotal / maxCost * 100
            : 0) + "%";

    $("agentBar").style.width =
        (maxCost > 0
            ? agentTotal / maxCost * 100
            : 0) + "%";

    $("selfBar").classList.toggle(
        "cheaper", selfCheaper
    );

    $("agentBar").classList.toggle(
        "cheaper", agentCheaper
    );

    // 更新成本明細

    display("detailProduct", usd(productTotalUSD));
    display("detailTax", usd(salesTaxUSD));
    display("detailCheckout", usd(checkoutUSD));
    display("detailTWD", twd(checkoutTWD));
    display("detailCardFee", twd(cardFeeTWD));
    display("detailFreight", twd(freightTWD));
    display("detailSelfOther", twd(selfOther));
    display("detailAgentProduct", twd(agentProductTotal));
    display("detailAgentOther", twd(agentExtra));
}

// 即時自動計算

form.addEventListener("input", calculate);

form.addEventListener("submit", event => {
    event.preventDefault();
});

// 購買數量減少

$("minus").addEventListener("click", () => {
    const current = number("quantity");

    $("quantity").value =
        Math.max(1, Math.floor(current || 1) - 1);

    calculate();
});

// 購買數量增加

$("plus").addEventListener("click", () => {
    const current = number("quantity");

    $("quantity").value =
        Math.max(1, Math.floor(current || 0) + 1);

    calculate();
});

// 重設計算機

form.addEventListener("reset", () => {
    setTimeout(() => {
        $("extraDetails").open = false;
        calculate();
    }, 0);
});

// 初始化

calculate();
// ========================================
// STEP 004 - Personal Settings
// ========================================

const SETTINGS_KEY = "tcbox-calculator-settings-v1";
const RATE_KEY = "tcbox-calculator-rate-v1";

const factorySettings = {
    cardFee: 1.5,
    freight: 170,
    salesTax: 0,
    agentShipping: 60
};

const settingMap = {
    cardFee: "settingCardFee",
    freight: "settingFreight",
    salesTax: "settingSalesTax",
    agentShipping: "settingAgentShipping"
};

function readStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(value)
        );
        return true;
    } catch {
        return false;
    }
}

function removeStorage(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch {
        return false;
    }
}

function loadSettings() {

    const stored = readStorage(SETTINGS_KEY);
    const result = { ...factorySettings };

    for (const key of Object.keys(factorySettings)) {

        const value = stored?.[key];

        const valid =
            typeof value === "number" &&
            Number.isFinite(value) &&
            value >= 0 &&
            (
                !["cardFee", "salesTax"].includes(key) ||
                value <= 100
            );

        if (valid) {
            result[key] = value;
        }
    }

    return result;
}

let personalSettings = loadSettings();

function applySettings() {

    for (const key of Object.keys(personalSettings)) {

        $(key).value = personalSettings[key];

        // 重設計算機時恢復個人設定，
        // 而非固定的原廠數值。

        $(key).defaultValue =
            personalSettings[key];
    }

    calculate();
}

function savePersonalSettings() {

    const success = writeStorage(
        SETTINGS_KEY,
        personalSettings
    );

    for (const key of Object.keys(personalSettings)) {
        $(key).defaultValue = personalSettings[key];
    }

    return success;
}

// 開啟設定視窗

$("settingsButton").addEventListener("click", () => {

    for (const key of Object.keys(settingMap)) {

        $(settingMap[key]).value =
            personalSettings[key];
    }

    $("settingsStatus").textContent = "";
    $("settingsDialog").showModal();
});

// 關閉設定視窗

$("closeSettings").addEventListener("click", () => {
    $("settingsDialog").close();
});

// 儲存設定

$("saveSettings").addEventListener("click", () => {

    const valid = Object.values(settingMap)
        .every(id => {

            const input = $(id);

            return input.value.trim() !== "" &&
                   Number.isFinite(Number(input.value)) &&
                   input.validity.valid;
        });

    if (!valid) {

        $("settingsStatus").textContent =
            "請確認所有設定數值皆有效。";

        return;
    }

    for (const key of Object.keys(settingMap)) {

        personalSettings[key] =
            Number($(settingMap[key]).value);
    }

    const success = savePersonalSettings();

    applySettings();

    if (success) {
        $("settingsDialog").close();
    } else {
        $("settingsStatus").textContent =
            "已套用，但瀏覽器無法永久保存設定。";
    }
});

// 恢復原廠設定

$("restoreSettings").addEventListener("click", () => {

    const confirmed = window.confirm(
        "確定恢復原廠費率設定？"
    );

    if (!confirmed) return;

    personalSettings = { ...factorySettings };

    const success = removeStorage(SETTINGS_KEY);

    applySettings();

    for (const key of Object.keys(settingMap)) {

        $(settingMap[key]).value =
            personalSettings[key];
    }

    $("settingsStatus").textContent = success
        ? "已恢復原廠設定。"
        : "已恢復本次設定，但無法清除儲存資料。";
});

// 主畫面修改常用費率時自動保存

for (const key of Object.keys(factorySettings)) {

    $(key).addEventListener("change", () => {

        const input = $(key);

        if (
            input.value.trim() !== "" &&
            input.validity.valid &&
            Number.isFinite(Number(input.value))
        ) {

            personalSettings[key] =
                Number(input.value);

            savePersonalSettings();
        }
    });
}


// ========================================
// STEP 004 - Exchange Rate
// ========================================

const RATE_API =
    "https://open.er-api.com/v6/latest/USD";

const CACHE_DURATION =
    24 * 60 * 60 * 1000;

let rateRequestRunning = false;
let rateEditVersion = 0;

function getCachedRate() {

    const cache = readStorage(RATE_KEY);

    if (
        cache &&
        Number.isFinite(cache.rate) &&
        cache.rate > 0 &&
        Number.isFinite(cache.savedAt)
    ) {
        return cache;
    }

    return null;
}

function formatRateDate(timestamp) {

    if (!Number.isFinite(timestamp)) {
        return "日期不明";
    }

    return new Date(timestamp * 1000)
        .toLocaleDateString("zh-TW", {
            timeZone: "Asia/Taipei"
        });
}

function applyExchangeRate(cache, prefix) {

    const rate =
        Number(cache.rate.toFixed(4));

    $("rate").value = rate;
    $("rate").defaultValue = rate;

    $("rateStatus").textContent =
        prefix +
        "｜資料日期：" +
        formatRateDate(cache.updatedAt);

    calculate();
}

async function refreshExchangeRate(force = false) {

    if (rateRequestRunning) return;

    const cached = getCachedRate();

    // 24 小時內優先使用快取，
    // 避免每次開啟網站都呼叫 API。

    if (
        !force &&
        cached &&
        Date.now() - cached.savedAt < CACHE_DURATION
    ) {

        applyExchangeRate(cached, "參考匯率");
        return;
    }

    rateRequestRunning = true;

    const editVersion = rateEditVersion;

    $("refreshRate").disabled = true;

    $("rateStatus").textContent =
        "正在取得最新匯率…";

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        8000
    );

    try {

        const response = await fetch(RATE_API, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error("HTTP error");
        }

        const data = await response.json();

        const rate = data.rates?.TWD;

        if (
            data.result !== "success" ||
            !Number.isFinite(rate) ||
            rate <= 0
        ) {
            throw new Error("Invalid rate");
        }

        const cache = {
            rate: rate,
            updatedAt: data.time_last_update_unix,
            savedAt: Date.now()
        };

        writeStorage(RATE_KEY, cache);

        // 如果使用者在取得匯率期間
        // 已手動修改數值，不強制覆蓋。

        if (rateEditVersion === editVersion) {

            applyExchangeRate(cache, "參考匯率");

        } else {

            $("rate").defaultValue =
                Number(cache.rate.toFixed(4));

            $("rateStatus").textContent =
                "目前使用手動輸入匯率";
        }

    } catch (error) {

        if (rateEditVersion !== editVersion) {

            $("rateStatus").textContent =
                "目前使用手動輸入匯率";

        } else if (cached) {

            applyExchangeRate(
                cached,
                "更新失敗，使用上次匯率"
            );

        } else {

            $("rateStatus").textContent =
                "無法取得匯率，請手動確認或輸入";
        }

    } finally {

        clearTimeout(timeout);

        rateRequestRunning = false;

        $("refreshRate").disabled = false;
    }
}

// 手動更新匯率

$("refreshRate").addEventListener("click", () => {
    refreshExchangeRate(true);
});

// 手動輸入匯率

$("rate").addEventListener("input", () => {

    rateEditVersion++;

    $("rateStatus").textContent =
        "目前使用手動輸入匯率";
});

// 重設時恢復參考匯率狀態

form.addEventListener("reset", () => {

    rateEditVersion++;

    setTimeout(() => {

        const cached = getCachedRate();

        if (cached) {

            applyExchangeRate(
                cached,
                "上次取得的參考匯率"
            );

        } else {

            $("rateStatus").textContent =
                "預設匯率僅供示範，請手動確認";
        }

    }, 0);
});

// STEP 004 初始化

applySettings();

const initialRate = getCachedRate();

if (initialRate) {

    applyExchangeRate(
        initialRate,
        "上次取得的參考匯率"
    );

} else {

    $("rateStatus").textContent =
        "預設匯率僅供示範";
}

refreshExchangeRate();
