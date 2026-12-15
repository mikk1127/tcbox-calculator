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
