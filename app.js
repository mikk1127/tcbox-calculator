"use strict";

const $ = id => document.getElementById(id);

const form = $("calculator");

const SETTINGS_KEY = "tcbox-calculator-settings-v1";
const RATE_KEY = "tcbox-calculator-rate-v1";

const RATE_API = "https://open.er-api.com/v6/latest/USD";

const CACHE_DURATION = 24 * 60 * 60 * 1000;

// ========================================
// Factory settings
// ========================================

const factorySettings = {
    cardFee: 1.5,
    freight: 170,
    fuelFee: 10,
    salesTax: 0,
    agentShipping: 60,
    premium: 0
};

const settingMap = {
    cardFee: "settingCardFee",
    freight: "settingFreight",
    fuelFee: "settingFuelFee",
    salesTax: "settingSalesTax",
    agentShipping: "settingAgentShipping",
    premium: "settingPremium"
};

const inputIds = [
    "quantity",
    "price",
    "rate",
    "cardFee",
    "weight",
    "freight",
    "fuelFee",
    "salesTax",
    "foreignShipping",
    "localShipping",
    "importFee",
    "agentPrice",
    "agentShipping",
    "agentOther",
    "premium"
];

// ========================================
// Utilities
// ========================================

const number = id => Number($(id).value);

const cents = value => Math.round(value * 100);

const twd = value =>
    "NT$ " + Math.round(value).toLocaleString("en-US");

const usd = value =>
    "US$ " + value.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });

const decimal = value =>
    value.toLocaleString("en-US", {
        maximumFractionDigits: 4
    });

function display(id, value) {
    $(id).textContent = value;
}

function validInput(id) {

    const input = $(id);

    return input.value.trim() !== "" &&
           Number.isFinite(Number(input.value)) &&
           input.validity.valid;
}

function validateInputs() {
    return inputIds.every(validInput);
}

function showError() {
    $("errorMessage").hidden = false;
    $("results").hidden = true;
}

// ========================================
// Local storage
// ========================================

function readStorage(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

function writeStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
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

// ========================================
// Shipping calculation
// ========================================

function calculateShipping() {

    const weight = number("weight");
    const freight = number("freight");
    const fuel = number("fuelFee");

    const mode = $("weightMode").value;

    let billedWeight;

    if (mode === "actual") {

        // 已知實際計費重量，不再進位。

        billedWeight = weight;

    } else {

        // 保守估算：整磅進位。
        // 0 lb 表示不需要集運。

        billedWeight = weight === 0
            ? 0
            : Math.max(1, Math.ceil(weight));
    }

    const baseCost = billedWeight * freight;

    const fuelCost = billedWeight * fuel;

    return {
        billedWeight,
        combinedRate: freight + fuel,
        baseCost,
        fuelCost,
        total: baseCost + fuelCost
    };
}

function updateShippingPreview() {

    const actual = $("weightMode").value === "actual";

    display(
        "weightLabel",
        actual
            ? "實際計費重量（lb）"
            : "包裹總重量（lb）"
    );

    display(
        "weightHint",
        actual
            ? "直接使用集運商提供的計費重量，不再進位。"
            : "保守估算：整磅進位，最低 1 lb；0 lb 表示無集運費。"
    );

    const warning = $("weightWarning");

    warning.hidden = true;

    if (!["weight", "freight", "fuelFee"].every(validInput)) {

        display("billedWeight", "—");
        display("combinedFreight", "—");
        display("shippingTotal", "—");

        return null;
    }

    const shipping = calculateShipping();

    if (!Number.isFinite(shipping.total)) {

        display("billedWeight", "—");
        display("combinedFreight", "—");
        display("shippingTotal", "—");

        return null;
    }

    display(
        "billedWeight",
        decimal(shipping.billedWeight) + " lb"
    );

    display(
        "combinedFreight",
        twd(shipping.combinedRate) + "/lb"
    );

    display("shippingTotal", twd(shipping.total));

    if (number("weight") > 22) {

        warning.hidden = false;

        warning.textContent =
            "重量超過 22 lb，請確認是否需要拆單或適用特殊運送方案。";

    } else if (
        actual &&
        number("weight") > 0 &&
        number("weight") < 1
    ) {

        warning.hidden = false;

        warning.textContent =
            "計費重量低於 1 lb，請確認集運商實際最低收費。";
    }

    return shipping;
}

// ========================================
// Core calculator
// ========================================

function calculate() {

    // 即使其他商品欄位尚未填寫，
    // 集運費仍可獨立顯示。

    const shipping = updateShippingPreview();

    if (!validateInputs() || !shipping) {
        showError();
        return;
    }

    const quantity = number("quantity");

    const price = number("price");
    const rate = number("rate");

    const cardFeeRate = number("cardFee") / 100;
    const salesTaxRate = number("salesTax") / 100;

    const foreignShipping = number("foreignShipping");
    const localShipping = number("localShipping");
    const importFee = number("importFee");

    const agentPrice = number("agentPrice");
    const agentShipping = number("agentShipping");
    const agentOther = number("agentOther");

    const premium = number("premium");

    // Overseas self-purchase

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

    const selfOther =
        localShipping + importFee;

    const selfTotal =
        checkoutTWD +
        cardFeeTWD +
        shipping.total +
        selfOther;

    const selfAverage =
        selfTotal / quantity;

    // Purchasing agent

    const agentProductTotal =
        agentPrice * quantity;

    const agentExtra =
        agentShipping + agentOther;

    const agentTotal =
        agentProductTotal + agentExtra;

    const agentAverage =
        agentTotal / quantity;

    // Actual cost comparison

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

    // Price thresholds

    const breakEven =
        (selfTotal - agentExtra) / quantity;

    const acceptableTotal =
        selfTotal + premium;

    const acceptablePrice =
        (acceptableTotal - agentExtra) / quantity;

    const actualPremium =
        Math.max(0, agentTotal - selfTotal);

    if (![
        selfTotal,
        agentTotal,
        difference,
        breakEven,
        acceptableTotal,
        acceptablePrice,
        savingRate
    ].every(Number.isFinite)) {

        showError();
        return;
    }

    $("errorMessage").hidden = true;
    $("results").hidden = false;

    // Compare to two decimal places

    const selfCents = cents(selfTotal);
    const agentCents = cents(agentTotal);

    const selfCheaper = selfCents < agentCents;
    const agentCheaper = agentCents < selfCents;

    let winner = "兩者成本相同";

    if (selfCheaper) {
        winner = "海外自購較便宜";
    } else if (agentCheaper) {
        winner = "委託代購較便宜";
    }

    // Display results

    display("selfTotal", twd(selfTotal));
    display("agentTotal", twd(agentTotal));

    display("selfAverage",
        "單盒 " + twd(selfAverage));

    display("agentAverage",
        "單盒 " + twd(agentAverage));

    display("winner", winner);

    display("difference", twd(difference));

    display("savingRate",
        "節省比例 " + savingRate.toFixed(2) + "%");

    display("averageDifference",
        "平均每盒價差 " + twd(averageDifference));

    // Round thresholds down to whole TWD,
    // avoiding a displayed limit above the actual limit.

    display(
        "breakEven",
        breakEven < 0
            ? "無可行報價"
            : twd(Math.floor(breakEven))
    );

    display(
        "acceptablePrice",
        acceptablePrice < 0
            ? "無可行報價"
            : twd(Math.floor(acceptablePrice))
    );

    display("actualPremium", twd(actualPremium));
    display("allowedPremium", twd(premium));
    display("acceptableTotal", twd(acceptableTotal));

    // Highlight cheaper option

    $("selfBox").classList.toggle(
        "cheaper", selfCheaper
    );

    $("agentBox").classList.toggle(
        "cheaper", agentCheaper
    );

    // Comparison bars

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

    // Purchase decision

    updateDecision(
        selfTotal,
        agentTotal,
        acceptableTotal
    );

    // Calculation details

    display("detailProduct", usd(productTotalUSD));
    display("detailTax", usd(salesTaxUSD));
    display("detailCheckout", usd(checkoutUSD));
    display("detailTWD", twd(checkoutTWD));
    display("detailCardFee", twd(cardFeeTWD));

    display("detailFreightBase",
        twd(shipping.baseCost));

    display("detailFuel",
        twd(shipping.fuelCost));

    display("detailFreight",
        twd(shipping.total));

    display("detailSelfOther", twd(selfOther));

    display("detailAgentProduct",
        twd(agentProductTotal));

    display("detailAgentOther", twd(agentExtra));
}

// ========================================
// Purchase decision
// ========================================

function updateDecision(
    selfTotal,
    agentTotal,
    acceptableTotal
) {

    const self = cents(selfTotal);
    const agent = cents(agentTotal);
    const limit = cents(acceptableTotal);

    let title;
    let message;
    let overLimit = false;

    if (agent < self) {

        title = "代購本身較便宜";

        message =
            "選擇代購可實際節省 " +
            twd(selfTotal - agentTotal) + "。";

    } else if (agent === self) {

        title = "兩者實際成本相同";

        message =
            "可依便利性、物流及個人偏好選擇。";

    } else if (agent <= limit) {

        title = "代購仍在可接受範圍";

        message =
            "代購多支付 " +
            twd(agentTotal - selfTotal) +
            "，未超過個人溢價上限。";

    } else {

        title = "建議優先考慮自購";

        message =
            "代購超出個人接受上限 " +
            twd(agentTotal - acceptableTotal) +
            "。";

        overLimit = true;
    }

    display("decisionTitle", title);
    display("decisionText", message);

    $("decisionBox").classList.toggle(
        "over-limit", overLimit
    );
}

// ========================================
// Personal settings
// ========================================

function loadSettings() {

    const stored = readStorage(SETTINGS_KEY);

    const result = { ...factorySettings };

    for (const key of Object.keys(factorySettings)) {

        const value = stored ? stored[key] : null;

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

        $(key).defaultValue =
            personalSettings[key];
    }

    calculate();
}

function savePersonalSettings() {

    for (const key of Object.keys(personalSettings)) {

        $(key).defaultValue =
            personalSettings[key];
    }

    return writeStorage(
        SETTINGS_KEY,
        personalSettings
    );
}

function openSettings() {

    for (const key of Object.keys(settingMap)) {

        $(settingMap[key]).value =
            personalSettings[key];
    }

    display("settingsStatus", "");

    const dialog = $("settingsDialog");

    if (typeof dialog.showModal === "function") {
        dialog.showModal();
    } else {
        dialog.setAttribute("open", "");
    }
}

function closeSettings() {

    const dialog = $("settingsDialog");

    if (typeof dialog.close === "function") {
        dialog.close();
    } else {
        dialog.removeAttribute("open");
    }
}

function saveSettingsFromDialog() {

    const valid = Object.values(settingMap)
        .every(validInput);

    if (!valid) {

        display(
            "settingsStatus",
            "請確認所有設定數值皆有效。"
        );

        return;
    }

    for (const key of Object.keys(settingMap)) {

        personalSettings[key] =
            number(settingMap[key]);
    }

    const success = savePersonalSettings();

    applySettings();

    if (success) {

        closeSettings();

    } else {

        display(
            "settingsStatus",
            "已套用，但瀏覽器無法永久保存設定。"
        );
    }
}

function restoreFactorySettings() {

    if (!window.confirm("確定恢復原廠費率設定？")) {
        return;
    }

    personalSettings = { ...factorySettings };

    const success = removeStorage(SETTINGS_KEY);

    applySettings();

    for (const key of Object.keys(settingMap)) {

        $(settingMap[key]).value =
            personalSettings[key];
    }

    display(
        "settingsStatus",
        success
            ? "已恢復原廠設定。"
            : "已恢復本次設定，但無法清除儲存資料。"
    );
}

// ========================================
// Exchange rate
// ========================================

let rateRequestRunning = false;
let rateEditVersion = 0;
let lastKnownRate = null;

function getCachedRate() {

    const cache =
        lastKnownRate || readStorage(RATE_KEY);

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

    display(
        "rateStatus",
        prefix +
        "｜資料日期：" +
        formatRateDate(cache.updatedAt)
    );

    calculate();
}

// Timeout covers both HTTP request and JSON parsing.

async function requestRateData() {

    const controller =
        typeof AbortController === "function"
            ? new AbortController()
            : null;

    let timer;

    try {

        const request = async () => {

            const options = {
                cache: "no-store"
            };

            if (controller) {
                options.signal = controller.signal;
            }

            const response = await fetch(
                RATE_API,
                options
            );

            if (!response.ok) {
                throw new Error(
                    "HTTP " + response.status
                );
            }

            return await response.json();
        };

        const timeout = new Promise((resolve, reject) => {

            timer = setTimeout(() => {

                if (controller) {
                    controller.abort();
                }

                reject(new Error("匯率連線逾時"));

            }, 8000);
        });

        return await Promise.race([
            request(),
            timeout
        ]);

    } finally {

        clearTimeout(timer);
    }
}

async function refreshExchangeRate(force = false) {

    if (rateRequestRunning) return;

    const cached = getCachedRate();

    const freshCache =
        cached &&
        Date.now() >= cached.savedAt &&
        Date.now() - cached.savedAt < CACHE_DURATION;

    if (!force && freshCache) {

        applyExchangeRate(cached, "參考匯率");
        return;
    }

    rateRequestRunning = true;

    const editVersion = rateEditVersion;

    $("refreshRate").disabled = true;

    display(
        "rateStatus",
        "正在取得最新參考匯率…"
    );

    try {

        const data = await requestRateData();

        const rate =
            data && data.rates
                ? data.rates.TWD
                : null;

        if (
            !data ||
            data.result !== "success" ||
            !Number.isFinite(rate) ||
            rate <= 0
        ) {
            throw new Error("Invalid rate data");
        }

        const cache = {
            rate,
            updatedAt: data.time_last_update_unix,
            savedAt: Date.now()
        };

        lastKnownRate = cache;

        writeStorage(RATE_KEY, cache);

        if (rateEditVersion === editVersion) {

            applyExchangeRate(cache, "參考匯率");

        } else {

            $("rate").defaultValue =
                Number(cache.rate.toFixed(4));

            display(
                "rateStatus",
                "目前使用手動輸入匯率"
            );
        }

    } catch (error) {

        console.warn(
            "TCBox exchange rate:",
            error
        );

        if (rateEditVersion !== editVersion) {

            display(
                "rateStatus",
                "目前使用手動輸入匯率"
            );

        } else if (cached) {

            applyExchangeRate(
                cached,
                "更新失敗，使用上次匯率"
            );

        } else {

            display(
                "rateStatus",
                "無法取得匯率，目前數值僅供示範，請手動確認。"
            );
        }

    } finally {

        rateRequestRunning = false;

        $("refreshRate").disabled = false;
    }
}

// ========================================
// Events
// ========================================

function bindEvents() {

    form.addEventListener("input", calculate);

    $("weightMode").addEventListener(
        "change", calculate
    );

    form.addEventListener("submit", event => {
        event.preventDefault();
    });

    $("minus").addEventListener("click", () => {

        const current = number("quantity");

        $("quantity").value =
            Math.max(
                1,
                Math.floor(current || 1) - 1
            );

        calculate();
    });

    $("plus").addEventListener("click", () => {

        const current = number("quantity");

        $("quantity").value =
            Math.max(
                1,
                Math.floor(current || 0) + 1
            );

        calculate();
    });

    $("settingsButton").addEventListener(
        "click", openSettings
    );

    $("closeSettings").addEventListener(
        "click", closeSettings
    );

    $("saveSettings").addEventListener(
        "click", saveSettingsFromDialog
    );

    $("restoreSettings").addEventListener(
        "click", restoreFactorySettings
    );

    // Auto-save frequently used parameters.

    for (const key of Object.keys(factorySettings)) {

        $(key).addEventListener("change", () => {

            if (validInput(key)) {

                personalSettings[key] = number(key);

                savePersonalSettings();
            }
        });
    }

    $("refreshRate").addEventListener("click", () => {

        refreshExchangeRate(true);
    });

    $("rate").addEventListener("input", () => {

        rateEditVersion++;

        display(
            "rateStatus",
            "目前使用手動輸入匯率"
        );
    });

    // Reset transaction but preserve personal defaults.

    form.addEventListener("reset", () => {

        rateEditVersion++;

        setTimeout(() => {

            $("extraDetails").open = false;
            $("costDetails").open = false;

            applySettings();

            const cached = getCachedRate();

            if (cached) {

                applyExchangeRate(
                    cached,
                    "上次取得的參考匯率"
                );

            } else {

                $("rate").value = 32.5;
                $("rate").defaultValue = 32.5;

                display(
                    "rateStatus",
                    "預設匯率僅供示範，請手動確認。"
                );
            }

            calculate();

        }, 0);
    });
}

// ========================================
// Initialization
// ========================================

function initialize() {

    try {

        bindEvents();

        applySettings();

        const cached = getCachedRate();

        if (cached) {

            applyExchangeRate(
                cached,
                "上次取得的參考匯率"
            );

        } else {

            display(
                "rateStatus",
                "預設匯率僅供示範"
            );
        }

        calculate();

        window.tcboxReady = true;

        refreshExchangeRate();

        console.log(
            "TCBox Calculator Build 1.0.4.1 initialized."
        );

    } catch (error) {

        console.error(
            "TCBox initialization error:",
            error
        );

        display(
            "rateStatus",
            "初始化失敗，請重新整理網頁。"
        );
    }
}

initialize();
// ========================================
// STEP 005 - PWA Registration
// ========================================

let pwaReady = false;

function updatePwaStatus() {

    const status =
        document.getElementById("pwaStatus");

    if (!status) return;

    if (!navigator.onLine) {

        status.textContent = pwaReady

            ? "離線模式｜仍可使用成本計算功能"

            : "目前離線｜離線快取尚未確認";

        return;
    }

    status.textContent = pwaReady

        ? "離線功能已就緒"

        : "正在準備離線功能…";
}

async function registerServiceWorker() {

    const status =
        document.getElementById("pwaStatus");

    if (!("serviceWorker" in navigator)) {

        if (status) {

            status.textContent =
                "目前瀏覽器不支援離線安裝功能";
        }

        return;
    }

    try {

        const registration =
            await navigator.serviceWorker.register(

                "./sw.js",

                {
                    scope: "./",
                    updateViaCache: "none"
                }

            );

        await navigator.serviceWorker.ready;

        pwaReady = true;

        updatePwaStatus();

        // 開啟 App 時檢查是否有新版。

        if (navigator.onLine) {

            registration.update().catch(error => {

                console.warn(
                    "PWA update check:",
                    error
                );

            });

        }

        console.log(
            "TCBox PWA Build 1.0.5 ready."
        );

    } catch (error) {

        console.warn(
            "Service Worker registration:",
            error
        );

        if (status) {

            status.textContent =
                "離線功能尚未就緒，請連線後重新整理。";
        }
    }
}

// ========================================
// Network Status
// ========================================

window.addEventListener("online", () => {

    updatePwaStatus();

    // 恢復連線時檢查參考匯率。

    if (
        $("rateStatus").textContent.indexOf(
            "手動輸入"
        ) === -1
    ) {

        refreshExchangeRate();
    }

});

window.addEventListener("offline", () => {

    updatePwaStatus();

});

// ========================================
// PWA Initialization
// ========================================

registerServiceWorker();
