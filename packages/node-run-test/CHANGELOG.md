# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.0.10](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.9...node-run-test@1.0.10) (2026-12-14)



### 🛠　Build System

* **node-run-test:** 更新 bin 指令別名配置 ([5823224](https://github.com/bluelovers/ws-jest/commit/5823224848c1cbdda04f3b5d156b7e9f13678712))


## [1.0.9](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.8...node-run-test@1.0.9) (2026-12-14)



### 📦　Code Refactoring

* **node-run-test:** 簡化選項值判定邏輯並新增工具函式 ([8f3a4b0](https://github.com/bluelovers/ws-jest/commit/8f3a4b03e327e9ba6f6ca2cf914fa57ac07ee16a))


## [1.0.8](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.7...node-run-test@1.0.8) (2026-12-13)



### ✨　Features

* **env:** 新增 NRT 環境變數型別定義與相關測試 ([6853533](https://github.com/bluelovers/ws-jest/commit/68535331482335cad46c3941e93fe962e6d372c4))


### 📦　Code Refactoring

* **node-run-test:** 優化選項解析判定邏輯並擴充環境變數型別 ([b0cd0e3](https://github.com/bluelovers/ws-jest/commit/b0cd0e3686a992821894144178b9ac709aaa288b))


## [1.0.7](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.6...node-run-test@1.0.7) (2026-12-12)



### 📦　Code Refactoring

* **node-run-test:** 優化測試報告器判定邏輯並新增詢問狀態檢查 ([caadb04](https://github.com/bluelovers/ws-jest/commit/caadb04545cf8d58ef336620f19c17a374b0fe39))


## [1.0.6](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.5...node-run-test@1.0.6) (2026-12-12)



### 📦　Code Refactoring

* **node-run-test:** 優化測試報告器 (reporter) 的判定與解析邏輯 ([07a0661](https://github.com/bluelovers/ws-jest/commit/07a0661ed0d584c68f18e4cee7eb2b503cfeb67f))


### 🚨　Tests

* **node-run-test:** 新增 CLI 快照斷言工具並擴充參數解析測試 ([bf95d5a](https://github.com/bluelovers/ws-jest/commit/bf95d5a14fe66d0f64ef3c186c24ad6b13b93dfb))


### 🛠　Build System

* update build ([125f08d](https://github.com/bluelovers/ws-jest/commit/125f08d5647b4f14a7b026a598af515a9ba47533))


## [1.0.5](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.4...node-run-test@1.0.5) (2026-12-12)



### ✨　Features

* **node-run-test:** 為 yargs 設定新增參數別名 ([83d47b0](https://github.com/bluelovers/ws-jest/commit/83d47b0ff8391cb34f2f6fbe8ff7dc56baa40cc3))
* **node-run-test:** 新增互動式測試模式選擇功能 ([c5d5793](https://github.com/bluelovers/ws-jest/commit/c5d5793a6497a0685b2458e707b13554b2c4ac89))


### 📦　Code Refactoring

* **node-run-test:** 優化互動模式判定邏輯與參數傳遞架構 ([2171341](https://github.com/bluelovers/ws-jest/commit/2171341773dad8e6a33f86c340e917a0cddf9ee0))


## [1.0.4](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.3...node-run-test@1.0.4) (2026-12-12)



### ✨　Features

* **node-run-test:** 新增環境變數控制機制以優化執行行為 ([ce118ad](https://github.com/bluelovers/ws-jest/commit/ce118ad8cd2d21cb34d37079f59d4a03319b4106))


### 📦　Code Refactoring

* **node-run-test:** 重構執行參數解析流程並優化型別定義 ([d1a9659](https://github.com/bluelovers/ws-jest/commit/d1a9659c3b6da9b2c5ff3414cb96260e9c90c780))


### 🛠　Build System

* update build ([aa52d41](https://github.com/bluelovers/ws-jest/commit/aa52d41f61ed4163ca9b6f87facd2126b38f66c1))
* **config:** 優化測試指令與新增 node-run-test 二進位檔 ([2bc779f](https://github.com/bluelovers/ws-jest/commit/2bc779f449c63d0d477134374355c6d033e088d9))


### ♻️　Chores

* **node-run-test:** 新增 nrt 命令別名 ([512b46a](https://github.com/bluelovers/ws-jest/commit/512b46a50c94eea590ca78f57246f743f71fb002))


## [1.0.3](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.2...node-run-test@1.0.3) (2026-12-11)



### 🔖　Miscellaneous

* . ([023b629](https://github.com/bluelovers/ws-jest/commit/023b62952b29bdeda3dde50ba90f8ba10d35bcf1))


## [1.0.2](https://github.com/bluelovers/ws-jest/compare/node-run-test@1.0.1...node-run-test@1.0.2) (2026-12-11)



### ✨　Features

* **node-run-test:** 支援以指定工作目錄解析環境變數檔案 ([767197e](https://github.com/bluelovers/ws-jest/commit/767197ec013e67517a8a1f2402a9d83ab15bc852))


### 📦　Code Refactoring

* **node-run-test:** 在 setupToYargs 使用 const type parameter ([8e90cff](https://github.com/bluelovers/ws-jest/commit/8e90cff464c15e3d14db79a89cb56292c9cea187))
* **node-run-test:** 優化環境變數解析邏輯並重構核心函式 ([c4afd7d](https://github.com/bluelovers/ws-jest/commit/c4afd7d66f503de6322700805b11898dbc18b32b))


### 🚨　Tests

* **node-run-test:** 更新環境變數測試的斷言方式 ([6d03e29](https://github.com/bluelovers/ws-jest/commit/6d03e295168d358a154e5f094834302a78c91c47))


### 🛠　Build System

* update build ([6bff8bc](https://github.com/bluelovers/ws-jest/commit/6bff8bc9d1047d249c6bf70d88d44b8ae17551dc))


### ♻️　Chores

* **node-run-test:** 移除未使用的依賴套件 node-test-maybe ([ae148bf](https://github.com/bluelovers/ws-jest/commit/ae148bf3df6d546335a230e635f882358f6b1396))


## 1.0.1 (2026-12-10)



### 🐛　Bug Fixes

* **node-run-test:** 優化非互動模式預設值並重構參數映射邏輯 ([95a03a6](https://github.com/bluelovers/ws-jest/commit/95a03a66d4ba2ee537bc2474423c8f535d5b670d))


### ✨　Features

* **node-run-test:** 新增環境變數管理功能 ([612be5c](https://github.com/bluelovers/ws-jest/commit/612be5ce809cd038c24d862650d83d9ef7fb728d))
* **node-run-test:** 支援執行檔定義並優化函式回傳值 ([7c2678d](https://github.com/bluelovers/ws-jest/commit/7c2678d5b81ea9f6a7bd5d40c1e9a98951bf0864))
* **node-run-test:** 擴充參數映射機制以支援帶值選項與多重 reporter ([5695035](https://github.com/bluelovers/ws-jest/commit/5695035b6e8395aa8fcbad8c56496729c3d9f5d2))
* **node-run-test:** 重構參數解析邏輯並引入 Enum 模式管理 ([45c2387](https://github.com/bluelovers/ws-jest/commit/45c238794e858f6f3c21c3b729a6963eeed6f341))
* **node-run-test:** 新增 node-run-test 工具包 ([4375361](https://github.com/bluelovers/ws-jest/commit/4375361251d95f8efb7dedd00c2d3caecfdc7f0a))
* **ui:** 實作互動式測試報告器選取功能 ([a8bdec4](https://github.com/bluelovers/ws-jest/commit/a8bdec4d11764651dd01b43bf592a63c5d5cac5e))


### 📦　Code Refactoring

* **cli:** 使用 yargs/helpers 優化參數解析 ([938a0e2](https://github.com/bluelovers/ws-jest/commit/938a0e29a36334304e46199ba9b043e54b9a0c7d))
* **node-run-test:** 將測試檔案參數名稱從 filePattern 改為 file ([8b186e5](https://github.com/bluelovers/ws-jest/commit/8b186e5b50d71905eef87c199930eb2b4119a701))
* **node-run-test:** 整合 filePattern 選項至參數改寫流程 ([78b1258](https://github.com/bluelovers/ws-jest/commit/78b12588310b1f10d5591f47a0ec5323435598e4))
* **node-run-test:** 引入 verbose 模式並改用 cross-spawn-extra ([85824d4](https://github.com/bluelovers/ws-jest/commit/85824d41b347a42c367894b3dbd54684b47316a1))
* **node-run-test:** 重構參數改寫邏輯以分離解析與轉換職責 ([ce22e70](https://github.com/bluelovers/ws-jest/commit/ce22e702204de9744a5c75a7c5fd30a585439964))
* **node-run-test:** 模組化核心邏輯以提升程式碼可維護性 ([f1f4c5d](https://github.com/bluelovers/ws-jest/commit/f1f4c5dc5d65178aa17835c568e60ca1c1d24529))
* **tty:** 將測試報告器選擇邏輯從單選改為多選 ([b2239da](https://github.com/bluelovers/ws-jest/commit/b2239da31f4d516e5d50768391298dfdcb551767))
* **tty:** 修正互動式模式選擇邏輯與型別定義 ([712ab97](https://github.com/bluelovers/ws-jest/commit/712ab97aeca7a4c2f9d9fc1927ef724fcf69fb08))
* **ui:** 更新互動式報告器選項清單 ([a7d1fe3](https://github.com/bluelovers/ws-jest/commit/a7d1fe36d3c422ce6edc753e160142871764c9d6))


### 📚　Documentation

* **node-run-test:** 更新文件說明文件與套件描述 ([c8a0a19](https://github.com/bluelovers/ws-jest/commit/c8a0a19ab35cad1af9817db251ad55f73bbef574))
* **readme:** 新增關於設計動機與參數排序問題的說明 ([7dca885](https://github.com/bluelovers/ws-jest/commit/7dca885a810077c1dd6d6ba4e3024de74dd5e526))


### 🚨　Tests

* **node-run-test:** 更新參數重命名相關的測試案例 ([74b9a27](https://github.com/bluelovers/ws-jest/commit/74b9a27b4dcf499774036cea20b0586c52852fb8))
* **node-run-test:** 完善 CLI 選項說明與參數轉發單元測試 ([cbfc9d5](https://github.com/bluelovers/ws-jest/commit/cbfc9d5bc5a7705e9220e5c2d5673a2a6ca46b48))


### 🛠　Build System

* update build ([93514ca](https://github.com/bluelovers/ws-jest/commit/93514caf353ddae1dfce9fd7f209069222280742))
* update build ([09c1801](https://github.com/bluelovers/ws-jest/commit/09c1801b0391fce11d28298d86f117ba15dd6a17))
* update build ([fda43d4](https://github.com/bluelovers/ws-jest/commit/fda43d4d2cfa7f5af5c2f099f52992cd02cf4593))


### ♻️　Chores

* **node-run-test:** 更新套件關鍵字以提升搜尋相關性 ([fba4005](https://github.com/bluelovers/ws-jest/commit/fba4005b624ff1cb47fbe86a316730156c5d7f61))
* **node-run-test:** 優化測試腳本流程與完善 filePattern 單元測試 ([02636e4](https://github.com/bluelovers/ws-jest/commit/02636e4ab74e1f53175c37d711c79430c15d910b))


### 🔖　Miscellaneous

* . ([3e45c4e](https://github.com/bluelovers/ws-jest/commit/3e45c4ec8b30fd732dd576f43dea7942a8d08650))
