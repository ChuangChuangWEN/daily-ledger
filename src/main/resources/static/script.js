//表單操作、畫面更新、資料呈現、收支統計

/* ==================================================
   01. 全域變數與基本設定
   ================================================== */

// 簡化取得 HTML 元素的寫法
const $ = id => document.getElementById(id);

// 收入與支出的分類選項
const categories = {
    支出: [
        '餐飲',
        '交通',
        '購物',
        '娛樂',
        '生活',
        '醫療',
        '其他'
    ],
    收入: [
        '薪資',
        '獎金',
        '投資',
        '其他'
    ]
};

// 儲存所有交易紀錄
let records = [];

// 儲存目前正在修改的交易紀錄
let editing = null;

//載入記帳紀錄
async function loadTransactions() {
    try {

        // TODO 1：呼叫 getTransactions()
        // 等待後端回傳資料
        // 將資料存入 records
        records = await getTransactions();

        // TODO 2：使用 console.log()
        // 顯示 records 的內容
        console.log("後端取得的資料：", records);
        console.log("目前記錄筆數：", records.length); 
        
        render();

    } catch (error) {

        // TODO 3：使用 console.error()
        // 顯示錯誤內容
        console.error(error);

        // TODO 4：使用 alert()
        // 提示使用者「讀取記帳資料失敗」
        alert("讀取記帳資料失敗");

    }
}



/* ==================================================
   02. 共用工具函式
   ================================================== */

// 取得今天的日期，格式為 YYYY-MM-DD
const today = () => {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// 將金額轉換為新台幣顯示格式
const money = n => 'NT$ ' + n.toLocaleString('zh-TW');


/* ==================================================
   03. 收支分類與自訂分類
   ================================================== */

// 根據收入或支出，更新分類下拉選單
function setCategories() {

    $('category').replaceChildren(
        ...categories[$('type').value].map(
            c => new Option(c, c)
        )
    );

    toggleOther();
}


// 判斷是否顯示自訂分類輸入欄位
function toggleOther() {

    const show = $('category').value === '其他';

    // 選擇「其他」時顯示輸入欄位
    $('otherWrap').hidden = !show;

    // 選擇「其他」時，自訂分類為必填
    $('other').required = show;

    // 未選擇「其他」時，清除自訂分類內容
    if (!show) {
        $('other').value = '';
    }
}


// 監聽收支類型變更
$('type').addEventListener('change', setCategories);

// 監聽分類選項變更
$('category').addEventListener('change', toggleOther);


/* ==================================================
   04. 金額輸入限制
   ================================================== */

// 金額欄位僅保留 0～9 的數字
$('amount').addEventListener('input', e => {

    e.target.value = e.target.value.replace(/[^0-9]/g, '');

});


/* ==================================================
   05. 重設記帳表單
   ================================================== */

function reset() {

    // 清除目前修改中的紀錄
    editing = null;

    // 清空表單內容
    $('form').reset();

    // 日期預設為今天
    $('date').value = today();

    // 重新設定分類選項
    setCategories();

    // 恢復儲存按鈕文字
    $('save').textContent = '儲存紀錄';

    // 隱藏取消修改按鈕
    $('cancel').hidden = true;
}


/* ==================================================
   06. 畫面更新與收支統計
   ================================================== */

function render() {

    /* ----------------------------------------------
       6-1. 篩選與排序交易紀錄
       ---------------------------------------------- */

    // 篩選所選月份的交易紀錄
    // 依照日期由新到舊排序
    const rows = records
        .filter(r => r.date.startsWith($('month').value))
        .sort((a, b) => b.date.localeCompare(a.date));


    /* ----------------------------------------------
       6-2. 初始化統計變數
       ---------------------------------------------- */

    let inc = 0;    // 收入總金額
    let exp = 0;    // 支出總金額

    // 儲存各支出分類的累計金額
    const totals = new Map();

    // 清除原本的交易紀錄與統計圖表
    $('list').replaceChildren();
    $('bars').replaceChildren();


    /* ----------------------------------------------
       6-3. 逐筆處理交易紀錄
       ---------------------------------------------- */

    for (const r of rows) {

        // 計算收入與支出總金額
        if (r.type === '收入') {

            inc += r.amount;

        } else {

            exp += r.amount;

            // 累計各分類的支出金額
            totals.set(
                r.category,
                (totals.get(r.category) || 0) + r.amount
            );
        }


        /* ------------------------------------------
           建立單筆交易紀錄的 HTML 元素
           ------------------------------------------ */

        const item = document.createElement('div');
        item.className = 'record';


        // 建立交易分類資訊
        const info = document.createElement('div');
        info.textContent = r.category;


        // 建立日期與備註資訊
        const detail = document.createElement('small');

        detail.textContent = r.date + ' · ' + r.note;

        info.append(detail);


        // 建立交易金額
        const value = document.createElement('strong');

        // 收入使用綠色，支出使用紅色
        value.className = r.type === '收入'
            ? 'green'
            : 'red';

        // 收入顯示正號，支出顯示負號
        value.textContent =
            (r.type === '收入' ? '+' : '−') + money(r.amount);


        /* ------------------------------------------
            建立修改與刪除按鈕
            ------------------------------------------ */

            const actions = document.createElement('div');
            actions.className = 'actions';

            for (const [label, fn] of [

                // 修改交易紀錄
                [
                    '修改',
                    () => edit(r)
                ],

                // FR-005 刪除交易紀錄
                [
                    '刪除',
                    async () => {

                        // 確認使用者是否要刪除
                        if (!confirm('確定刪除這筆紀錄？')) {
                            return;
                        }

                        try {

                            // 呼叫 Java DELETE API
                            await deleteTransaction(r.id);

                        } catch (error) {

                            console.error(error);
                            alert('刪除記帳紀錄失敗');
                            return;

                        }

                        // 如果刪除的是目前修改中的紀錄
                        // 則重設記帳表單
                        if (editing && editing.id === r.id) {
                            reset();
                        }

                        try {

                            // 重新取得 Java 後端資料
                            records = await getTransactions();

                            // 更新交易紀錄、收支統計及圖表
                            render();

                            $('message').textContent =
                                '刪除紀錄成功';

                        } catch (error) {

                            console.error(error);
                            alert('資料已刪除，但畫面載入失敗，請重新整理');

                        }
                    }
                ]

            ]) {

                // 建立按鈕
                const b = document.createElement('button');

                b.textContent = label;
                b.onclick = fn;

                actions.append(b);
            }

        /* ------------------------------------------
           將交易紀錄加入網頁
           ------------------------------------------ */

        item.append(info, value, actions);

        $('list').append(item);
    }


    /* ----------------------------------------------
       6-4. 更新本月收支摘要
       ---------------------------------------------- */

    // 本月收入
    $('income').textContent = money(inc);

    // 本月支出
    $('expense').textContent = money(exp);

    // 本月結餘 = 收入 - 支出
    $('balance').textContent = money(inc - exp);


    /* ----------------------------------------------
       6-5. 無資料時的提示訊息
       ---------------------------------------------- */

    if (!rows.length) {
        $('list').textContent = '目前沒有交易紀錄';
    }

    if (!exp) {
        $('bars').textContent = '目前沒有支出紀錄';
    }


    /* ----------------------------------------------
       6-6. 建立支出分類統計長條圖
       ---------------------------------------------- */

    for (const [name, total] of totals) {

        // 建立分類名稱、金額及百分比文字
        const label = document.createElement('div');

        label.textContent =
            `${name} · ${money(total)} (${Math.round(total / exp * 100)}%)`;


        // 建立長條圖背景
        const bar = document.createElement('div');
        bar.className = 'bar';


        // 建立長條圖填滿區域
        const fill = document.createElement('span');

        // 根據支出占比設定長條圖寬度
        fill.style.width = total / exp * 100 + '%';


        // 將統計圖表加入網頁
        bar.append(fill);

        $('bars').append(label, bar);
    }
}


/* ==================================================
   07. 修改交易紀錄
   ================================================== */

function edit(r) {

    // 記錄目前正在修改的交易
    editing = r;


    // 回填收支類型
    $('type').value = r.type;

    // 更新分類選項
    setCategories();


    // 判斷是否為自訂分類
    $('category').value = r.custom
        ? '其他'
        : r.category;

    toggleOther();


    // 回填自訂分類
    if (r.custom) {
        $('other').value = r.category;
    }


    // 回填原本的交易資料
    $('amount').value = r.amount;
    $('date').value = r.date;
    $('note').value = r.note;


    // 將儲存按鈕改為更新紀錄
    $('save').textContent = '更新紀錄';

    // 顯示取消修改按鈕
    $('cancel').hidden = false;

    // 將畫面移動至記帳表單
    $('entry').scrollIntoView();
}


/* ==================================================
   08. 表單提交與資料儲存
   ================================================== */

$('form').addEventListener('submit', async e => {

    // 阻止表單提交後重新整理網頁
    e.preventDefault();

    /* ----------------------------------------------
       8-1. 取得使用者輸入資料
       ---------------------------------------------- */

    const amount = Number($('amount').value);
    const custom = $('category').value === '其他';

    const category = custom
        ? $('other').value.trim()
        : $('category').value;

    /* ----------------------------------------------
       8-2. 驗證輸入資料
       ---------------------------------------------- */

    if (
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        !category ||
        category.length > 10
    ) {
        $('message').textContent =
            '請輸入正整數金額與有效分類';
        return;
    }

    /* ----------------------------------------------
       8-3. 建立交易紀錄物件
       ---------------------------------------------- */

    const r = {
        type: $('type').value,
        amount,
        date: $('date').value,
        category,
        custom,
        note: $('note').value
    };

    /* ----------------------------------------------
       8-4. 判斷新增或修改交易紀錄
       ---------------------------------------------- */

    // 記錄目前是否為修改模式
    const isEditing = editing !== null;

    // 避免重複點擊儲存按鈕
    $('save').disabled = true;

    try {

        if (isEditing) {

            // 呼叫 PUT API 修改既有紀錄
            await updateTransaction(editing.id, r);

        } else {

            // 呼叫 POST API 新增紀錄
            await addTransaction(r);

        }

    } catch (error) {

        console.error(error);

        $('message').textContent = isEditing
            ? '修改記帳資料失敗'
            : '新增記帳資料失敗';

        return;

    } finally {

        $('save').disabled = false;

    }

    /* ----------------------------------------------
       8-5. 更新網頁畫面
       ---------------------------------------------- */

    // 切換至交易所屬月份
    $('month').value = r.date.slice(0, 7);

    // 重設表單
    reset();

    try {

        // 重新取得 Java 後端的資料
        records = await getTransactions();

        // 更新畫面及收支統計
        render();

        // 顯示成功訊息
        $('message').textContent = isEditing
            ? '修改紀錄成功'
            : '新增紀錄成功';

    } catch (error) {

        console.error(error);

        $('message').textContent =
            '資料已儲存，但畫面載入失敗，請重新整理';

    }

});


/* ==================================================
   09. 其他事件監聽
   ================================================== */

// 點擊取消修改按鈕時，重設表單
$('cancel').onclick = reset;

// 切換統計月份時，重新更新畫面
$('month').onchange = render;


/* ==================================================
   10. 系統初始化
   ================================================== */

// 預設統計月份為當前年月
$('month').value = today().slice(0, 7);

// 初始化記帳表單
reset();

// 初始化收支統計與交易紀錄畫面
loadTransactions();


// 向後端查詢符合條件的記帳資料
async function searchTransactions(filters = {}) {

    try {

        const result = await getTransactions(filters);

        console.table(result);

        return result;

    } catch (error) {

        console.error(error);

        alert("查詢記帳資料失敗");

        throw error;
    }
}
