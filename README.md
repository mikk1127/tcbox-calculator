# TCBox Calculator

球員卡自購與代購成本計算機

A lightweight trading card purchase cost calculator.

![Version](https://img.shields.io/badge/Version-1.0.0-164E3B)
![Platform](https://img.shields.io/badge/Platform-PWA-164E3B)
![Price](https://img.shields.io/badge/Price-Free-164E3B)

## 使用連結

https://mikk1127.github.io/tcbox-calculator/

## 專案介紹

TCBox Calculator 是一款專為球員卡收藏玩家設計的
輕量化成本計算工具。

透過整合商品價格、美元匯率、刷卡手續費、
海外消費稅、集運費及代購報價，
協助使用者比較海外自購與委託代購的實際成本。

除了價格比較，也提供個人可接受溢價設定，
讓使用者依照自身需求做出購買決策。

## 主要功能

- 海外自購成本計算
- 委託代購成本計算
- 美元參考匯率自動更新
- 手動匯率輸入
- 集運重量及運費自動換算
- 燃油附加費設定
- 總成本及單盒成本比較
- 成本差額及節省比例
- 代購單盒平衡報價
- 個人可接受溢價
- 可接受代購單盒報價
- 購買決策輔助
- 完整成本計算明細
- 個人費率設定保存
- PWA 安裝及離線使用

## 使用方式

1. 輸入商品名稱及購買盒數。
2. 輸入海外商品價格。
3. 確認美元匯率及刷卡手續費。
4. 輸入集運重量及相關費用。
5. 輸入代購單盒報價及額外費用。
6. 設定個人可接受溢價。
7. 查看成本比較及購買建議。

所有計算結果皆會即時更新。

## App 安裝方式

### iOS / iPadOS

1. 使用 Safari 開啟網站。
2. 點選分享按鈕。
3. 選擇加入主畫面。
4. 確認安裝。

### Android

1. 使用 Chrome 開啟網站。
2. 點選瀏覽器選單。
3. 選擇安裝應用程式或加到主畫面。
4. 確認安裝。

### Desktop

使用支援 PWA 的 Chrome 或 Edge 瀏覽器，
透過瀏覽器的應用程式安裝功能進行安裝。

## 離線使用

首次使用需要網路連線，以完成程式快取。

離線功能就緒後，即使沒有網路，
仍可使用成本計算及個人設定功能。

離線期間無法取得最新匯率，
可使用上次取得的匯率或手動輸入。

## 計算原則

### 海外自購總成本

海外結帳金額 × 美元匯率
＋刷卡手續費
＋集運費
＋台灣境內運費
＋進口稅及其他費用

### 委託代購總成本

代購單盒報價 × 購買盒數
＋台灣境內運費
＋其他費用

### 代購接受上限

海外自購總成本＋個人可接受溢價

### 可接受單盒報價

（代購接受上限－代購額外費用）÷ 購買盒數

個人可接受溢價僅作為決策依據，
不會計入實際自購成本。

## 技術架構

- HTML5
- CSS3
- Vanilla JavaScript
- Progressive Web App
- Service Worker
- LocalStorage
- GitHub Pages

## 專案結構

    tcbox-calculator/
    ├── index.html
    ├── style.css
    ├── app.js
    ├── manifest.json
    ├── sw.js
    ├── icon-192.png
    ├── icon-512.png
    ├── apple-touch-icon.png
    └── README.md

## 隱私及資料保存

本工具不需要註冊帳號，
亦未建立使用者資料庫。

個人設定及匯率快取保存在使用者裝置中。

取得參考匯率時，會向第三方匯率服務發送請求。
網站託管及第三方服務可能依其政策處理連線資訊。

## 參考資料

- ExchangeRate-API
  https://www.exchangerate-api.com/

- Buy&Ship 運費說明
  https://www.buyandship.com.tw/shipping/pricing/

## 免責聲明

本工具提供成本估算及購買決策參考。

參考匯率、集運費率及相關費用可能隨時間變動，
實際支出應以銀行、商家、物流及代購業者收費為準。

本工具與上述品牌或服務商無官方合作關係。

## 版本資訊

Version 1.0.0
Build 1.0.5

## 維護方向

以維持工具的簡潔性、穩定性及易用性為主，
優先處理程式錯誤與相容性問題。

## About TCBox

Designed for trading card collectors.

Collect smarter, spend wiser.
