console.log("api.js 載入成功");


// 查詢與篩選記帳紀錄
async function getTransactions(filters = {}) {

    const params = new URLSearchParams();

    // 將有效的查詢條件加入網址
    Object.entries(filters).forEach(([key, value]) => {

        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {

            params.append(key, value);
        }
    });

    const query = params.toString();

    const url = query
        ? `/api/transactions?${query}`
        : "/api/transactions";

    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(
            `查詢記帳資料失敗：HTTP ${response.status}`
        );
    }

    return await response.json();
}

// 新增記錄 // 功能：將記帳資料傳送給 Java 後端

async function addTransaction(transaction) {

    //設定 API 網址
    const response = await fetch("/api/transactions",{

        //設定 HTTP 方法
        method:"POST",

        headers: {
            "Content-Type": "application/json"
        },

        //將物件轉換成 JSON 字串
        body: JSON.stringify(transaction)

    });

    //將後端回傳結果解析成資料
    const data = await response.json();

    //回傳新增結果
    return data;

}

// FR-004 修改記帳紀錄
async function updateTransaction(id, transaction) {

    const response = await fetch(`/api/transactions/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(transaction)
    });

    if (!response.ok) {
        throw new Error("修改記帳紀錄失敗：" + response.status);
    }

    return await response.json();
}


// FR-005 刪除記帳紀錄
async function deleteTransaction(id) {

    const response = await fetch(`/api/transactions/${id}`, {
        method: "DELETE"
    });

    // 判斷刪除是否成功
    if (!response.ok) {
        throw new Error("刪除記帳紀錄失敗：" + response.status);
    }
}

/* ==================================================
   統計分析 API
   ================================================== */

async function getStatistics(filters = {}) {

    const params = new URLSearchParams();

    // 將有效的日期條件加入網址
    Object.entries(filters).forEach(([key, value]) => {

        if (
            value !== undefined &&
            value !== null &&
            value !== ""
        ) {

            params.append(key, value);

        }

    });

    const query = params.toString();

    const url = query
        ? `/api/statistics?${query}`
        : "/api/statistics";

    // 向 Java 後端取得統計資料
    const response = await fetch(url);

    if (!response.ok) {

        throw new Error(
            `取得統計資料失敗：HTTP ${response.status}`
        );

    }

    return await response.json();

}



// ==================================================
// 預算管理 API
// ==================================================


// FR-013 查詢指定月份的預算
async function getBudgets(month) {

    const params = new URLSearchParams({
        month: month
    });

    const response = await fetch(
        `/api/budgets?${params}`
    );

    if (!response.ok) {

        throw new Error(
            `查詢預算失敗：HTTP ${response.status}`
        );

    }

    return await response.json();

}


// FR-012 新增預算
async function addBudget(budget) {

    const response = await fetch("/api/budgets", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(budget)

    });

    if (!response.ok) {

        if (response.status === 409) {

            throw new Error(
                "該月份已存在相同分類的預算"
            );

        }

        throw new Error(
            `新增預算失敗：HTTP ${response.status}`
        );

    }

    return await response.json();

}


// FR-014 修改預算
async function updateBudget(id, budget) {

    const response = await fetch(
        `/api/budgets/${id}`, {

        method: "PUT",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(budget)

    });

    if (!response.ok) {

        if (response.status === 409) {

            throw new Error(
                "該月份已存在相同分類的預算"
            );

        }

        throw new Error(
            `修改預算失敗：HTTP ${response.status}`
        );

    }

    return await response.json();

}


// FR-015 刪除預算
async function deleteBudget(id) {

    const response = await fetch(
        `/api/budgets/${id}`, {

        method: "DELETE"

    });

    if (!response.ok) {

        throw new Error(
            `刪除預算失敗：HTTP ${response.status}`
        );

    }

}
