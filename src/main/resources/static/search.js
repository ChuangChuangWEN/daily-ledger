/* ==================================================
   01. 基本設定
   ================================================== */

const $ = id => document.getElementById(id);

// 儲存全部交易資料，供分類選單使用
let allTransactions = [];

// 儲存目前查詢結果
let searchResults = [];


// 預設分類
const categories = {

    支出: [
        "餐飲",
        "交通",
        "購物",
        "娛樂",
        "生活",
        "醫療"
    ],

    收入: [
        "薪資",
        "獎金",
        "投資"
    ]

};


/* ==================================================
   02. 金額格式轉換
   ================================================== */

function money(amount) {

    return "NT$ " + Number(amount).toLocaleString("zh-TW");

}


/* ==================================================
   03. 限制金額只能輸入數字
   ================================================== */

["minAmount", "maxAmount"].forEach(id => {

    $(id).addEventListener("input", event => {

        event.target.value = event.target.value.replace(
            /[^0-9]/g,
            ""
        );

    });

});


/* ==================================================
   04. 顯示操作訊息
   ================================================== */

function showMessage(message, isError = false) {

    $("searchMessage").textContent = message;

    $("searchMessage").classList.toggle(
        "error",
        isError
    );

}


/* ==================================================
   05. 分類選單連動
   ================================================== */

function updateCategories() {

    const type = $("searchType").value;

    const categorySelect = $("searchCategory");

    const previousValue = categorySelect.value;

    let availableCategories = [];


    // 根據收支類型取得預設分類

    if (type === "收入") {

        availableCategories = [...categories.收入];

    } else if (type === "支出") {

        availableCategories = [...categories.支出];

    } else {

        availableCategories = [
            ...categories.收入,
            ...categories.支出
        ];

    }


    // 取得資料庫中實際存在的分類
    // 包含使用者自行建立的分類

    const existingCategories = allTransactions

        .filter(record => {

            return !type || record.type === type;

        })

        .map(record => record.category)

        .filter(Boolean);


    // 合併分類並移除重複項目

    const uniqueCategories = [

        ...new Set([
            ...availableCategories,
            ...existingCategories
        ])

    ];


    // 清除原本的分類選項

    categorySelect.replaceChildren(
        new Option("全部分類", "")
    );


    // 建立新的分類選項

    uniqueCategories.forEach(category => {

        categorySelect.add(
            new Option(category, category)
        );

    });


    // 如果原本選擇的分類仍然存在，就保留

    if (uniqueCategories.includes(previousValue)) {

        categorySelect.value = previousValue;

    }

}


/* ==================================================
   06. 收集查詢條件
   ================================================== */

function getSearchFilters() {

    return {

        type: $("searchType").value,

        category: $("searchCategory").value,

        startDate: $("startDate").value,

        endDate: $("endDate").value,

        minAmount: $("minAmount").value,

        maxAmount: $("maxAmount").value,

        keyword: $("keyword").value.trim(),

        sort: $("searchSort").value

    };

}


/* ==================================================
   07. 驗證查詢條件
   ================================================== */

function validateFilters(filters) {

    // 驗證日期區間

    if (
        filters.startDate &&
        filters.endDate &&
        filters.startDate > filters.endDate
    ) {

        showMessage(
            "起始日期不可晚於結束日期",
            true
        );

        $("startDate").focus();

        return false;

    }


    // 驗證金額區間

    if (
        filters.minAmount !== "" &&
        filters.maxAmount !== "" &&
        Number(filters.minAmount) >
        Number(filters.maxAmount)
    ) {

        showMessage(
            "最低金額不可大於最高金額",
            true
        );

        $("minAmount").focus();

        return false;

    }


    return true;

}


/* ==================================================
   08. 計算查詢收支統計
   ================================================== */

function renderSearchSummary(records) {

    let income = 0;

    let expense = 0;


    records.forEach(record => {

        const amount = Number(record.amount);

        if (record.type === "收入") {

            income += amount;

        } else if (record.type === "支出") {

            expense += amount;

        }

    });


    const balance = income - expense;


    $("searchIncome").textContent = money(income);

    $("searchExpense").textContent = money(expense);

    $("searchBalance").textContent = money(balance);

}


/* ==================================================
   09. 建立表格欄位
   ================================================== */

function createCell(value, className = "") {

    const cell = document.createElement("td");

    cell.textContent = value ?? "";

    if (className) {

        cell.className = className;

    }

    return cell;

}


/* ==================================================
   10. 顯示查詢結果
   ================================================== */

function renderSearchResults(records) {

    const tbody = $("searchResultBody");

    // 清除舊的查詢結果

    tbody.replaceChildren();


    // 更新查詢筆數

    $("resultCount").textContent =
        `共 ${records.length} 筆紀錄`;


    // 判斷是否查無資料

    $("emptyResult").hidden = records.length !== 0;


    // 逐筆建立交易紀錄

    records.forEach(record => {

        const row = document.createElement("tr");

        const isIncome = record.type === "收入";


        // 日期

        row.appendChild(
            createCell(record.date)
        );


        // 收支類型

        row.appendChild(
            createCell(
                record.type,
                isIncome ? "green" : "red"
            )
        );


        // 分類

        row.appendChild(
            createCell(record.category)
        );


        // 備註

        row.appendChild(
            createCell(record.note || "—")
        );


        // 金額

        const amountText =
            (isIncome ? "+" : "−") +
            money(record.amount);

        row.appendChild(

            createCell(

                amountText,

                isIncome
                    ? "amount-cell green"
                    : "amount-cell red"

            )

        );


        tbody.appendChild(row);

    });


    // 更新查詢收支統計

    renderSearchSummary(records);

}


/* ==================================================
   11. 執行後端查詢
   ================================================== */

async function searchTransactions() {

    // 取得查詢條件

    const filters = getSearchFilters();


    // 驗證查詢條件

    if (!validateFilters(filters)) {

        return;

    }


    // 查詢期間停用操作按鈕

    $("searchButton").disabled = true;

    $("clearButton").disabled = true;

    showMessage("正在查詢資料……");


    try {

        // 呼叫 api.js 的查詢方法

        searchResults = await getTransactions(filters);


        // 確認後端回傳格式

        if (!Array.isArray(searchResults)) {

            throw new Error("後端回傳格式不正確");

        }


        // 更新查詢結果

        renderSearchResults(searchResults);


        showMessage(
            `查詢完成，共 ${searchResults.length} 筆紀錄`
        );


        console.log("查詢條件：", filters);

        console.table(searchResults);


    } catch (error) {

        console.error(error);

        searchResults = [];

        renderSearchResults(searchResults);

        $("emptyResult").hidden = true;

        showMessage(
            "查詢失敗，請確認後端服務是否正常運作",
            true
        );

    } finally {

        // 查詢結束後恢復按鈕

        $("searchButton").disabled = false;

        $("clearButton").disabled = false;

    }

}


/* ==================================================
   12. 清除查詢條件
   ================================================== */

async function clearFilters() {

    // 恢復表單預設值

    $("searchForm").reset();


    // 重新建立分類選單

    updateCategories();

    $("searchCategory").value = "";


    // 重新查詢全部交易紀錄

    await searchTransactions();

}


/* ==================================================
   13. 事件監聽
   ================================================== */

// 收支類型改變時更新分類

$("searchType").addEventListener(
    "change",
    updateCategories
);


// 點擊查詢按鈕

$("searchForm").addEventListener(
    "submit",
    async event => {

        // 避免表單重新載入頁面

        event.preventDefault();

        await searchTransactions();

    }
);


// 點擊清除條件按鈕

$("clearButton").addEventListener(
    "click",
    clearFilters
);


/* ==================================================
   14. 查詢頁面初始化
   ================================================== */

async function initializeSearchPage() {

    $("searchButton").disabled = true;

    $("clearButton").disabled = true;

    showMessage("正在讀取記帳資料……");

    try {

        // 取得全部交易紀錄

        allTransactions = await getTransactions();


        if (!Array.isArray(allTransactions)) {

            throw new Error("後端回傳格式不正確");

        }


        // 建立分類選單

        updateCategories();


        // 預設查詢全部交易紀錄

        await searchTransactions();


    } catch (error) {

        console.error(error);

        showMessage(
            "初始化失敗，請確認資料庫及後端服務",
            true
        );

    } finally {

        $("searchButton").disabled = false;

        $("clearButton").disabled = false;

    }

}


// 頁面載入後執行初始化

initializeSearchPage();