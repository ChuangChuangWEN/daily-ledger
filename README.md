
# 日常帳本 Daily Ledger

![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Backend-green)
![MySQL](https://img.shields.io/badge/MySQL-8.4-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-yellow)

> 讓每一筆日常，都有跡可循。

## 一、專案簡介 Project Overview

日常帳本是一套以 Java、Spring Boot、MySQL
及 JavaScript 開發的個人財務管理 Web 系統。

透過日常收支紀錄、進階條件查詢、統計分析、
視覺化圖表及預算管理，協助使用者掌握個人財務狀態。

本專案以全端系統開發為學習目標，
從需求分析、功能規格設計、前端介面開發，
到後端 API 實作及資料庫整合，
逐步建立完整的 Web 應用程式。

---

## 二、開發目的 Project Objectives

- 熟悉 Java 基礎語法及物件導向程式設計。
- 學習 Spring Boot 後端開發。
- 實作 RESTful API 與 CRUD 功能。
- 整合 MySQL 關聯式資料庫。
- 學習前後端資料交換及非同步處理。
- 建立具備可維護性的分層式系統架構。
- 累積全端開發及問題排除經驗。

---

## 三、使用技術 Tech Stack

| 類別 | 使用技術 |
| --- | --- |
| 前端開發 | HTML5、CSS3、JavaScript |
| 後端開發 | Java、Spring Boot |
| 資料庫 | MySQL 8.4 |
| ORM | Spring Data JPA、Hibernate |
| API | RESTful API |
| 資料交換格式 | JSON |
| 專案建置工具 | Maven |
| 開發工具 | Visual Studio Code |
| 資料庫管理工具 | MySQL Workbench |
| 版本控制 | Git、GitHub |

---

## 四、系統功能 Features

### 4.1 記帳管理

- 新增收入與支出紀錄。
- 查詢歷史交易紀錄。
- 修改及刪除交易紀錄。
- 收支分類選擇。
- 自訂分類輸入。
- 金額與日期欄位驗證。
- MySQL 資料永久儲存。


### 4.2 進階查詢

- 收支類型篩選。
- 交易分類篩選。
- 指定月份查詢。
- 起始及結束日期查詢。
- 最低及最高金額查詢。
- 分類及備註關鍵字查詢。
- 日期及金額排序。
- 多條件組合查詢。


### 4.3 統計分析

- 總收入統計。
- 總支出統計。
- 收支結餘計算。
- 儲蓄率計算。
- 平均每日支出。
- 交易總筆數統計。
- 收入及支出分類占比。
- 每月收支比較。
- 視覺化統計圖表。


### 4.4 預算管理

- 每月總預算設定。
- 個別分類預算設定。
- 新增、查詢、修改及刪除預算。
- 防止相同月份及分類重複設定預算。
- 自動計算實際支出。
- 剩餘預算計算。
- 預算使用率進度條。
- 預算接近上限提醒。
- 預算用完及超支提醒。
- 交易紀錄與預算資料連動。


### 4.5 使用者介面

- 莫蘭迪藍色系介面。
- 側邊導覽列。
- 獨立進階查詢頁面。
- 獨立統計分析頁面。
- 獨立預算管理頁面。
- 響應式網頁設計（RWD）。

---

## 五、系統架構 System Architecture

本系統採用分層式架構，
將使用者介面、API 請求處理、
商業邏輯及資料存取分離，
以提高程式碼的可維護性。

```mermaid
flowchart TD
    A["Frontend<br/>HTML / CSS / JavaScript"]
    B["RESTful API<br/>HTTP / JSON"]
    C["Controller<br/>API 請求處理"]
    D["Service<br/>商業邏輯與資料驗證"]
    E["Repository<br/>資料存取"]
    F[("MySQL Database")]

    A <--> B
    B <--> C
    C <--> D
    D <--> E
    E <--> F
```

### 各層主要職責

| 架構層級 | 主要職責 |
| --- | --- |
| Frontend | 使用者操作及資料呈現 |
| Controller | 接收 HTTP 請求及回傳結果 |
| Service | 處理商業邏輯與資料驗證 |
| Repository | 執行資料庫存取 |
| Model | 定義資料物件及資料結構 |
| Database | 永久儲存交易及預算資料 |

---

## 六、REST API

### Transaction API

| Method | Endpoint | 功能 |
| --- | --- | --- |
| GET | `/api/transactions` | 查詢交易紀錄 |
| POST | `/api/transactions` | 新增交易紀錄 |
| PUT | `/api/transactions/{id}` | 修改交易紀錄 |
| DELETE | `/api/transactions/{id}` | 刪除交易紀錄 |

### Budget API

| Method | Endpoint | 功能 |
| --- | --- | --- |
| GET | `/api/budgets?month=2026-12` | 查詢指定月份預算 |
| POST | `/api/budgets` | 新增預算 |
| PUT | `/api/budgets/{id}` | 修改預算 |
| DELETE | `/api/budgets/{id}` | 刪除預算 |

---

## 七、系統操作畫面 Screenshots

### 7.1 首頁總覽

![Dashboard](docs/images/dashboard.png)

### 7.2 新增與修改記帳

![Transaction](docs/images/transaction.png)

### 7.3 進階交易查詢

![Search](docs/images/search.png)

### 7.4 統計分析

![Statistics](docs/images/statistics.png)

### 7.5 預算管理

![Budget](docs/images/budget.png)

### 7.6 預算超支提醒

![Budget Warning](docs/images/budget-warning.png)

---

## 八、安裝與執行 Getting Started

### 8.1 環境需求

- JDK 21
- MySQL Server 8.4
- Git
- Maven Wrapper

### 8.2 下載專案

```bash
git clone https://github.com/ChuangChuangWEN/daily-ledger.git
cd daily-ledger
```

### 8.3 建立資料庫

使用 MySQL Workbench 執行：

```sql
CREATE DATABASE IF NOT EXISTS ledger_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```


### 8.4 設定資料庫連線

於 Windows PowerShell 設定環境變數：

```powershell
$env:DB_USERNAME="root"
$env:LEDGER_DB_PASSWORD=[System.Net.NetworkCredential]::new("", (Read-Host "MySQL Password" -AsSecureString)).Password
```

系統透過環境變數取得 MySQL 資料庫帳號及密碼，
避免將資料庫密碼直接寫入原始碼或上傳至 GitHub。

請於同一個 PowerShell 終端機執行後續的系統啟動指令。


### 8.5 啟動系統

```powershell
.\mvnw.cmd spring-boot:run
```

### 8.6 開啟系統

於瀏覽器輸入：

http://localhost:8080

---

## 九、開發歷程 Development Process

- [x] 需求分析與功能規格設計
- [x] HTML、CSS、JavaScript 前端開發
- [x] Java 開發環境建置
- [x] Spring Boot 專案建置
- [x] RESTful API 開發
- [x] 記帳 CRUD 功能
- [x] 前後端 API 串接
- [x] MySQL 資料庫整合
- [x] 後端分層式架構重構
- [x] 多條件進階查詢
- [x] 統計分析
- [x] 視覺化圖表
- [x] 預算管理
- [x] 主要功能手動測試
- [x] GitHub 專案發布及文件整理

---

## 十、學習成果 Learning Outcomes

透過本專案開發，實際練習以下技術：

- Java 基礎語法與物件導向程式設計。
- Spring Boot Web 應用程式開發。
- Controller、Service、Repository 分層架構。
- Dependency Injection（依賴注入）。
- RESTful API 與 HTTP 請求處理。
- CRUD 資料操作。
- Spring Data JPA 與 MySQL 整合。
- JavaScript DOM 操作。
- Fetch API 與 JSON 資料交換。
- async / await 非同步處理。
- 前後端資料驗證。
- 系統除錯及問題排除。
- Git 版本控制。

---

## 十一、未來開發方向 Future Improvements

目前版本以核心功能及作品集展示為主，
後續預計擴充以下功能：

- [ ] CSV 資料匯出
- [ ] 資料備份
- [ ] 資料還原
- [ ] 獨立自訂分類管理
- [ ] 系統安全性強化
- [ ] 統一例外處理
- [ ] 自動化單元測試
- [ ] 整合測試

---

## 十二、版本紀錄 Version History

### V1.0.0

- 完成核心記帳管理功能。
- 完成 MySQL 資料庫整合。
- 完成進階查詢及統計分析。
- 完成預算管理及超支提醒。
- 完成前後端分層架構。

---

## 十三、開發說明

本專案為個人學習及作品集展示用途。

開發過程使用 AI 工具輔助技術學習、
程式碼實作、問題排查及文件整理，
並於本機環境進行功能操作與驗證。

目前系統以本機單人使用為主要情境，
尚未實作完整的使用者身分驗證及多使用者權限管理，
不建議直接部署為公開的財務管理服務。
