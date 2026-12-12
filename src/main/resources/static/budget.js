/*
負責：
- 讀取 MySQL 中的預算資料。
- 新增、修改、刪除預算。
- 切換預算月份。
- 顯示總預算與實際支出。
- 繪製預算使用率進度條。
- 顯示剩餘預算及超支警示。
- 處理重複預算及錯誤訊息。
*/


console.log("budget.js 載入成功");


// ==================================================
// 01. 全域變數
// ==================================================

const $ = id => document.getElementById(id);

let budgets = [];

let editingBudgetId = null;

let loadingVersion = 0;

let budgetBusy = false;


// 預設支出分類

const budgetCategories = [

    "總預算",
    "餐飲",
    "交通",
    "購物",
    "娛樂",
    "生活",
    "醫療"

];


// ==================================================
// 02. 取得目前月份
// ==================================================

function currentMonth() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;

}


// ==================================================
// 03. 金額格式化
// ==================================================

function formatMoney(amount) {

    return "NT$ " + Number(amount).toLocaleString(
        "zh-TW",
        {
            maximumFractionDigits: 2
        }
    );

}


// ==================================================
// 04. 顯示操作訊息
// ==================================================

function showBudgetMessage(message, error = false) {

    $("budgetMessage").textContent = message;

    $("budgetMessage").classList.toggle(
        "error",
        error
    );

}


// ==================================================
// 05. 自訂分類顯示
// ==================================================

function toggleBudgetOther() {

    const show =
        $("budgetCategory").value === "其他";

    $("budgetOtherWrap").hidden = !show;

    $("budgetOther").required = show;

    if (!show) {

        $("budgetOther").value = "";

    }

}


// ==================================================
// 06. 重設預算表單
// ==================================================

function resetBudgetForm() {

    editingBudgetId = null;

    $("budgetForm").reset();

    $("budgetFormTitle").textContent =
        "新增預算";

    $("budgetSave").textContent =
        "儲存預算";

    $("budgetCancel").hidden = true;

    toggleBudgetOther();

}


// ==================================================
// 07. 讀取指定月份預算
// ==================================================

async function loadBudgets() {

    const version = ++loadingVersion;

    const month = $("budgetMonth").value;

    if (!month) {

        budgets = [];

        renderBudgetSummary(0);

        $("budgetList").textContent =
            "請先選擇預算月份";

        return false;

    }

    try {

        // 同時讀取預算與指定月份的支出

        const [budgetData, expenses] =
            await Promise.all([

                getBudgets(month),

                getTransactions({

                    month: month,

                    type: "支出"

                })

            ]);


        // 避免快速切換月份時顯示舊資料

        if (version !== loadingVersion) {

            return false;

        }


        budgets = budgetData;


        // 計算當月所有支出

        const actualExpense = expenses.reduce(

            (total, transaction) =>

                total + Number(transaction.amount),

            0

        );


        console.log("預算資料：", budgets);

        console.log("本月實際支出：", actualExpense);


        renderBudgetSummary(actualExpense);

        renderBudgetList();

        return true;

    } catch (error) {

        if (version !== loadingVersion) {

            return false;

        }

        console.error(error);

        budgets = [];

        $("totalBudget").textContent = "—";

        $("budgetExpense").textContent = "—";

        $("remainingBudget").textContent = "—";

        $("budgetUsage").textContent = "—";

        $("budgetList").textContent =
            "預算資料讀取失敗，請重新整理頁面。";

        showBudgetMessage(error.message, true);

        return false;

    }

}


// ==================================================
// 08. 更新預算摘要
// ==================================================

function renderBudgetSummary(actualExpense) {

    const total = budgets.find(

        budget => budget.category === "總預算"

    );


    $("budgetExpense").textContent =
        formatMoney(actualExpense);


    // 尚未設定總預算

    if (!total) {

        $("totalBudget").textContent =
            "尚未設定";

        $("remainingBudget").textContent =
            "—";

        $("budgetUsage").textContent =
            "—";

        $("remainingBudget").classList.remove(
            "red",
            "green"
        );

        return;

    }


    // 已設定總預算

    $("totalBudget").textContent =
        formatMoney(total.amount);

    $("remainingBudget").textContent =
        formatMoney(total.remainingAmount);

    $("budgetUsage").textContent =
        Number(total.usageRate).toFixed(2) + "%";


    // 剩餘預算為負數時顯示紅色

    $("remainingBudget").classList.toggle(

        "red",

        Number(total.remainingAmount) < 0

    );

    $("remainingBudget").classList.toggle(

        "green",

        Number(total.remainingAmount) >= 0

    );

}


// ==================================================
// 09. 取得預算狀態樣式
// ==================================================

function getBudgetStatusClass(status) {

    if (
        status === "已超支" ||
        status === "預算用完"
    ) {

        return "danger";

    }

    if (status === "接近上限") {

        return "warning";

    }

    return "normal";

}


// ==================================================
// 10. 建立 HTML 元素
// ==================================================

function createBudgetElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {

        element.className = className;

    }

    if (text !== undefined) {

        element.textContent = text;

    }

    return element;

}


// ==================================================
// 11. 顯示預算清單
// ==================================================

function renderBudgetList() {

    const container = $("budgetList");

    container.replaceChildren();


    // 尚未設定任何預算

    if (budgets.length === 0) {

        container.appendChild(

            createBudgetElement(

                "p",

                "budget-empty",

                "本月尚未設定預算，請先新增一筆預算。"

            )

        );

        return;

    }


    // 將總預算放在清單最上方

    const sortedBudgets = [...budgets].sort(

        (a, b) =>

            Number(b.category === "總預算") -

            Number(a.category === "總預算")

    );


    sortedBudgets.forEach(budget => {

        const statusClass =
            getBudgetStatusClass(budget.status);

        const usageRate =
            Number(budget.usageRate);

        const remaining =
            Number(budget.remainingAmount);


        // 單筆預算容器

        const item = createBudgetElement(
            "article",
            "budget-item"
        );


        // 預算名稱及狀態

        const header = createBudgetElement(
            "div",
            "budget-item-header"
        );

        header.append(

            createBudgetElement(
                "h3",
                "",
                budget.category
            ),

            createBudgetElement(
                "span",
                `budget-${statusClass}`,
                budget.status
            )

        );


        // 預算金額與實際支出

        const amounts = createBudgetElement(
            "div",
            "budget-amount-row"
        );

        amounts.append(

            createBudgetElement(

                "span",

                "muted",

                `實際支出：${formatMoney(
                    budget.actualExpense
                )}`

            ),

            createBudgetElement(

                "span",

                "muted",

                `預算：${formatMoney(
                    budget.amount
                )}`

            )

        );


        // 建立預算進度條

        const progress = createBudgetElement(
            "div",
            "budget-progress"
        );

        const fill = createBudgetElement(

            "div",

            `budget-progress-fill ${statusClass}`

        );


        // 即使超支，進度條最多顯示100%

        fill.style.width =

            `${Math.max(
                0,
                Math.min(usageRate, 100)
            )}%`;

        progress.appendChild(fill);


        // 使用率及剩餘金額

        const details = createBudgetElement(
            "div",
            "budget-detail-row"
        );

        details.append(

            createBudgetElement(

                "span",

                `budget-${statusClass}`,

                `使用率：${usageRate.toFixed(2)}%`

            ),

            createBudgetElement(

                "span",

                remaining < 0
                    ? "budget-danger"
                    : "budget-normal",

                remaining < 0

                    ? `超支：${formatMoney(
                        Math.abs(remaining)
                    )}`

                    : `剩餘：${formatMoney(
                        remaining
                    )}`

            )

        );


        // 修改及刪除按鈕

        const actions = createBudgetElement(
            "div",
            "actions"
        );

        const editButton = createBudgetElement(
            "button",
            "",
            "修改"
        );

        editButton.type = "button";

        editButton.addEventListener(

            "click",

            () => editBudget(budget.id)

        );


        const deleteButton = createBudgetElement(
            "button",
            "",
            "刪除"
        );

        deleteButton.type = "button";

        deleteButton.addEventListener(

            "click",

            () => removeBudget(budget.id)

        );


        actions.append(
            editButton,
            deleteButton
        );


        // 組合完整預算紀錄

        item.append(

            header,

            amounts,

            progress,

            details,

            actions

        );

        container.appendChild(item);

    });

}


// ==================================================
// 12. 新增及修改預算
// ==================================================

$("budgetForm").addEventListener(

    "submit",

    async event => {

        event.preventDefault();

        if (budgetBusy) return;


        const month = $("budgetMonth").value;

        const selectedCategory =
            $("budgetCategory").value;

        const category =

            selectedCategory === "其他"

                ? $("budgetOther").value.trim()

                : selectedCategory;


        const amount =
            Number($("budgetAmount").value);


        // 驗證月份

        if (!month) {

            showBudgetMessage(
                "請選擇預算月份",
                true
            );

            return;

        }


        // 驗證分類

        if (!category) {

            showBudgetMessage(
                "請輸入預算分類",
                true
            );

            return;

        }


        // 避免自訂分類與既有分類衝突

        if (

            selectedCategory === "其他" &&

            budgetCategories.includes(category)

        ) {

            showBudgetMessage(

                "請直接選擇既有分類，不需要重複自訂",

                true

            );

            return;

        }


        // 驗證金額

        if (

            !Number.isSafeInteger(amount) ||

            amount <= 0 ||

            amount > 999999999

        ) {

            showBudgetMessage(

                "請輸入有效的正整數金額",

                true

            );

            return;

        }


        const budget = {

            month: month,

            category: category,

            amount: amount

        };


        const isEditing =
            editingBudgetId !== null;


        // 避免重複送出

        budgetBusy = true;

        $("budgetSave").disabled = true;

        $("budgetCancel").disabled = true;

        $("budgetMonth").disabled = true;


        try {

            if (isEditing) {

                await updateBudget(

                    editingBudgetId,

                    budget

                );

            } else {

                await addBudget(budget);

            }


            resetBudgetForm();

            const loaded = await loadBudgets();

            if (loaded) {

                showBudgetMessage(

                    isEditing

                        ? "預算修改成功"

                        : "預算新增成功"

                );

            } else {

                showBudgetMessage(

                    "預算已儲存，但畫面更新失敗，請重新整理",

                    true

                );

            }

        } catch (error) {

            console.error(error);

            showBudgetMessage(

                error.message,

                true

            );

        } finally {

            budgetBusy = false;

            $("budgetSave").disabled = false;

            $("budgetCancel").disabled = false;

            $("budgetMonth").disabled = false;

        }

    }

);


// ==================================================
// 13. 修改預算
// ==================================================

function editBudget(id) {

    if (budgetBusy) return;

    const budget = budgets.find(

        item => item.id === id

    );

    if (!budget) {

        showBudgetMessage(
            "找不到指定的預算",
            true
        );

        return;

    }


    editingBudgetId = id;


    // 判斷是否為自訂分類

    if (

        budgetCategories.includes(
            budget.category
        )

    ) {

        $("budgetCategory").value =
            budget.category;

        toggleBudgetOther();

    } else {

        $("budgetCategory").value = "其他";

        toggleBudgetOther();

        $("budgetOther").value =
            budget.category;

    }


    $("budgetAmount").value =
        budget.amount;

    $("budgetFormTitle").textContent =
        "修改預算";

    $("budgetSave").textContent =
        "更新預算";

    $("budgetCancel").hidden = false;

    showBudgetMessage("");

    $("budgetFormTitle").scrollIntoView({

        behavior: "smooth",

        block: "center"

    });

}


// ==================================================
// 14. 刪除預算
// ==================================================

async function removeBudget(id) {

    if (budgetBusy) return;

    const budget = budgets.find(

        item => item.id === id

    );

    if (!budget) return;


    const confirmed = confirm(

        `確定要刪除「${budget.category}」的預算嗎？`

    );

    if (!confirmed) return;


    budgetBusy = true;

    $("budgetSave").disabled = true;

    $("budgetCancel").disabled = true;

    $("budgetMonth").disabled = true;


    try {

        await deleteBudget(id);


        if (editingBudgetId === id) {

            resetBudgetForm();

        }


        const loaded = await loadBudgets();

        showBudgetMessage(

            loaded

                ? "預算刪除成功"

                : "預算已刪除，但畫面更新失敗",

            !loaded

        );

    } catch (error) {

        console.error(error);

        showBudgetMessage(

            error.message,

            true

        );

    } finally {

        budgetBusy = false;

        $("budgetSave").disabled = false;

        $("budgetCancel").disabled = false;

        $("budgetMonth").disabled = false;

    }

}


// ==================================================
// 15. 事件監聽
// ==================================================


// 切換預算月份

$("budgetMonth").addEventListener(

    "change",

    async () => {

        resetBudgetForm();

        showBudgetMessage("");

        await loadBudgets();

    }

);


// 切換預算分類

$("budgetCategory").addEventListener(

    "change",

    toggleBudgetOther

);


// 金額僅允許輸入數字

$("budgetAmount").addEventListener(

    "input",

    event => {

        event.target.value =

            event.target.value.replace(
                /[^0-9]/g,
                ""
            );

    }

);


// 取消修改

$("budgetCancel").addEventListener(

    "click",

    () => {

        resetBudgetForm();

        showBudgetMessage("");

    }

);


// 返回頁面時重新讀取資料

window.addEventListener(

    "pageshow",

    event => {

        if (event.persisted) {

            loadBudgets();

        }

    }

);


// ==================================================
// 16. 頁面初始化
// ==================================================

$("budgetMonth").value = currentMonth();

resetBudgetForm();

loadBudgets();
