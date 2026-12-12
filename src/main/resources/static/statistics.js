//負責取得統計條件、呼叫 API、更新摘要卡片、產生圖表及分類排行。


console.log("statistics.js 載入成功");


/* ==================================================
   01. 全域設定
   ================================================== */

const $ = id => document.getElementById(id);


// 儲存已建立的圖表

const charts = {};


// 莫蘭迪色系圖表配色

const chartColors = [

    "#91a8ba",
    "#789b89",
    "#bd8991",
    "#c7b89a",
    "#9b95b3",
    "#7da8a5",
    "#d0a58d",
    "#526d82",
    "#b6c2cb",
    "#a8b69d"

];


// 金額格式化

const money = value =>

    "NT$ " + Number(value).toLocaleString("zh-TW", {

        maximumFractionDigits: 2

    });


// 百分比格式化

const percentage = value =>

    Number(value).toFixed(2) + "%";


/* ==================================================
   02. 初始化統計日期
   ================================================== */

function initializeDates() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(
        now.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        now.getDate()
    ).padStart(2, "0");


    $("statisticsMonth").value =
        `${year}-${month}`;

    $("statisticsYear").value = year;

    $("statisticsStartDate").value =
        `${year}-${month}-01`;

    $("statisticsEndDate").value =
        `${year}-${month}-${day}`;

}


/* ==================================================
   03. 切換統計方式
   ================================================== */

function togglePeriodType() {

    const type = $("periodType").value;


    $("monthWrap").hidden =
        type !== "month";

    $("yearWrap").hidden =
        type !== "year";

    $("startDateWrap").hidden =
        type !== "custom";

    $("endDateWrap").hidden =
        type !== "custom";


    // 只有目前使用的欄位需要驗證

    $("statisticsMonth").required =
        type === "month";

    $("statisticsYear").required =
        type === "year";

    $("statisticsStartDate").required =
        type === "custom";

    $("statisticsEndDate").required =
        type === "custom";

}


/* ==================================================
   04. 取得統計日期區間
   ================================================== */

function getStatisticsFilters() {

    const type = $("periodType").value;

    let startDate;

    let endDate;


    // 指定月份

    if (type === "month") {

        const monthValue =
            $("statisticsMonth").value;

        if (!monthValue) {

            throw new Error("請選擇統計月份");

        }

        const [year, month] =
            monthValue.split("-").map(Number);


        // 取得該月份最後一天

        const lastDay =
            new Date(year, month, 0).getDate();


        startDate = `${monthValue}-01`;

        endDate = `${monthValue}-${lastDay}`;

    }


    // 指定年份

    else if (type === "year") {

        const year = Number(
            $("statisticsYear").value
        );

        if (
            !Number.isInteger(year) ||
            year < 1900 ||
            year > 9999
        ) {

            throw new Error("請輸入有效年份");

        }

        startDate = `${year}-01-01`;

        endDate = `${year}-12-31`;

    }


    // 自訂日期區間

    else {

        startDate =
            $("statisticsStartDate").value;

        endDate =
            $("statisticsEndDate").value;


        if (!startDate || !endDate) {

            throw new Error("請選擇完整日期區間");

        }

    }


    // 驗證日期順序

    if (startDate > endDate) {

        throw new Error(
            "起始日期不得晚於結束日期"
        );

    }


    return {

        startDate,

        endDate

    };

}


/* ==================================================
   05. 更新收支摘要卡片
   ================================================== */

function renderSummary(data) {

    $("statIncome").textContent =
        money(data.totalIncome);


    $("statExpense").textContent =
        money(data.totalExpense);


    $("statBalance").textContent =
        money(data.balance);


    // 沒有收入時，儲蓄率無法定義

    $("statSavingsRate").textContent =

        Number(data.totalIncome) === 0

        ? "—"

        : percentage(data.savingsRate);


    $("statAverageExpense").textContent =
        money(data.averageDailyExpense);


    $("statCount").textContent =
        `${data.transactionCount} 筆`;


    $("statCountDetail").textContent =

        `收入 ${data.incomeCount} 筆／` +

        `支出 ${data.expenseCount} 筆`;

}


/* ==================================================
   06. 建立或更新圖表
   ================================================== */

function createChart(id, config) {

    // 移除舊圖表，避免重複建立

    if (charts[id]) {

        charts[id].destroy();

        delete charts[id];

    }


    charts[id] = new Chart(

        $(id),

        config

    );

}


/* ==================================================
   07. 分類圓環圖
   ================================================== */

function renderCategoryChart(
    id,
    emptyId,
    categories
) {

    // 沒有資料時顯示提示文字

    if (!categories.length) {

        if (charts[id]) {

            charts[id].destroy();

            delete charts[id];

        }

        $(id).hidden = true;

        $(emptyId).hidden = false;

        return;

    }


    $(id).hidden = false;

    $(emptyId).hidden = true;


    createChart(id, {

        type: "doughnut",

        data: {

            labels: categories.map(
                item => item.category
            ),

            datasets: [{

                data: categories.map(
                    item => Number(item.amount)
                ),

                backgroundColor: categories.map(
                    (_, index) =>
                        chartColors[
                            index % chartColors.length
                        ]
                ),

                borderWidth: 3,

                borderColor: "#faf9f6",

                hoverOffset: 6

            }]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            cutout: "65%",

            plugins: {

                legend: {

                    position: "bottom"

                },

                tooltip: {

                    callbacks: {

                        label(context) {

                            const item =
                                categories[
                                    context.dataIndex
                                ];

                            return `${item.category}：` +

                                `${money(item.amount)} ` +

                                `(${percentage(item.percentage)})`;

                        }

                    }

                }

            }

        }

    });

}


/* ==================================================
   08. 每月收支比較長條圖
   ================================================== */

function renderMonthlyChart(monthlyStatistics) {

    createChart("monthlyChart", {

        type: "bar",

        data: {

            labels: monthlyStatistics.map(
                item => item.month
            ),

            datasets: [

                {

                    label: "收入",

                    data: monthlyStatistics.map(
                        item => Number(item.income)
                    ),

                    backgroundColor: "#789b89",

                    borderRadius: 6

                },

                {

                    label: "支出",

                    data: monthlyStatistics.map(
                        item => Number(item.expense)
                    ),

                    backgroundColor: "#bd8991",

                    borderRadius: 6

                }

            ]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: value => money(value)

                    }

                }

            },

            plugins: {

                legend: {

                    position: "bottom"

                },

                tooltip: {

                    callbacks: {

                        label: context =>

                            `${context.dataset.label}：` +

                            money(context.raw)

                    }

                }

            }

        }

    });

}


/* ==================================================
   09. 每月結餘折線圖
   ================================================== */

function renderBalanceChart(monthlyStatistics) {

    createChart("balanceChart", {

        type: "line",

        data: {

            labels: monthlyStatistics.map(
                item => item.month
            ),

            datasets: [{

                label: "每月結餘",

                data: monthlyStatistics.map(
                    item => Number(item.balance)
                ),

                borderColor: "#526d82",

                backgroundColor: "#91a8ba30",

                pointBackgroundColor: "#526d82",

                pointRadius: 5,

                pointHoverRadius: 7,

                borderWidth: 3,

                tension: 0.3,

                fill: true

            }]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            scales: {

                y: {

                    beginAtZero: true,

                    ticks: {

                        callback: value => money(value)

                    }

                }

            },

            plugins: {

                legend: {

                    position: "bottom"

                },

                tooltip: {

                    callbacks: {

                        label: context =>

                            "結餘：" + money(context.raw)

                    }

                }

            }

        }

    });

}


/* ==================================================
   10. 分類排行表格
   ================================================== */

function renderRanking(id, categories) {

    const tbody = $(id);

    // 清除原本的表格資料

    tbody.replaceChildren();


    // 沒有資料時顯示提示

    if (!categories.length) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.className = "empty-ranking";

        cell.textContent = "此期間沒有交易紀錄";

        row.appendChild(cell);

        tbody.appendChild(row);

        return;

    }


    // 逐筆產生排行資料

    categories.forEach((item, index) => {

        const row = document.createElement("tr");

        const values = [

            index + 1,

            item.category,

            money(item.amount),

            percentage(item.percentage),

            item.count

        ];


        values.forEach(value => {

            const cell =
                document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });


        tbody.appendChild(row);

    });

}


/* ==================================================
   11. 更新完整統計介面
   ================================================== */

function renderStatistics(data) {

    // 更新摘要

    renderSummary(data);


    // 更新收入分類排行

    renderRanking(

        "incomeRanking",

        data.incomeCategories

    );


    // 更新支出分類排行

    renderRanking(

        "expenseRanking",

        data.expenseCategories

    );


    // 確認 Chart.js 是否載入成功

    if (typeof Chart === "undefined") {

        return false;

    }


    // 收入圓環圖

    renderCategoryChart(

        "incomeChart",

        "incomeChartEmpty",

        data.incomeCategories

    );


    // 支出圓環圖

    renderCategoryChart(

        "expenseChart",

        "expenseChartEmpty",

        data.expenseCategories

    );


    // 每月收支比較

    renderMonthlyChart(

        data.monthlyStatistics

    );


    // 每月結餘趨勢

    renderBalanceChart(

        data.monthlyStatistics

    );

    return true;

}


/* ==================================================
   12. 向 Java 後端取得統計資料
   ================================================== */

async function loadStatistics() {

    const message = $("statisticsMessage");

    const button = $("statisticsSubmit");


    try {

        button.disabled = true;

        button.textContent = "統計中...";

        message.textContent = "正在取得統計資料...";

        message.className = "muted";


        // 取得使用者選擇的統計條件

        const filters = getStatisticsFilters();


        // 呼叫 API

        const data = await getStatistics(filters);


        console.log("後端統計資料：", data);


        // 更新頁面

        const chartsRendered =
            renderStatistics(data);


        // 顯示操作結果

        message.textContent =

            `統計期間：${data.startDate} ～ ` +

            `${data.endDate}，` +

            `共 ${data.transactionCount} 筆紀錄` +

            (chartsRendered

                ? ""

                : "（圖表套件載入失敗）"
            );


        message.className =
            chartsRendered ? "green" : "red";

    }

    catch (error) {

        console.error(error);

        message.textContent =

            error.message +

            "，目前畫面可能仍為上次統計結果。";

        message.className = "red";

    }

    finally {

        button.disabled = false;

        button.textContent = "更新統計";

    }

}


/* ==================================================
   13. 事件監聽
   ================================================== */

$("periodType").addEventListener(

    "change",

    togglePeriodType

);


$("statisticsForm").addEventListener(

    "submit",

    async event => {

        event.preventDefault();

        await loadStatistics();

    }

);


/* ==================================================
   14. 頁面初始化
   ================================================== */

initializeDates();

togglePeriodType();

loadStatistics();
