# 星夢千禧：香江經理人 (Millennium Stardom: Hong Kong 2000)

香港千禧年代（2000–2002）娛樂圈經理人模擬經營遊戲，支援電腦及 iPhone 主畫面安裝（PWA）遊玩！

## 遊戲特色
- **8 位千禧香港傳奇藝人**（容祖兒、楊千嬅、陳奕迅、謝霆鋒、陳慧琳、古天樂、梁詠琪、鄭秀文），最多同時管理 4 位王牌。
- **32 章專屬視覺小說故事線**（每位藝人 4 章分支劇情與代表金曲解鎖）。
- **多元玩法**：週期排程與動態演繹舞台、通告試鏡競爭、自訂唱片製作室、紅館 Live 節奏互動舞台、全港記者招待會、互動香江 2000 大地圖、四台流行榜與年底頒獎典禮。
- **4 首內建千禧合成器配樂**（預設開啟，支援一鍵切歌）。
- **iPhone 最佳化**：支援加至主畫面全螢幕啟動（附專屬「星」App 圖示）、防雙擊縮放與防誤觸選取。

## 上載至 GitHub 並免費發佈到 iPhone 玩（GitHub Pages）
1. 在 GitHub 建立一個新的公開儲存庫（Repository），例如 `millennium-stardom`。
2. 將解壓後的所有檔案推送到 `main` 分支：
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Millennium Stardom HK 2000"
   git branch -M main
   git remote add origin https://github.com/<你的用戶名>/millennium-stardom.git
   git push -u origin main
   ```
3. 在 GitHub 儲存庫打開 **Settings → Pages → Source**，選擇 **GitHub Actions**。
4. 等待約 1 分鐘自動部署完成，用 **iPhone Safari** 打開產生的網址 → 點擊底部 **分享按鈕** → **「加入主畫面」** 即可像原生 App 一樣全螢幕暢玩！

## 本地開發啟動
```bash
npm install
npm run dev
```
