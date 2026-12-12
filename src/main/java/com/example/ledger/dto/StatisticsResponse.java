//負責定義後端回傳給前端的統計資料格式

package com.example.ledger.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record StatisticsResponse(

        // 統計期間
        LocalDate startDate,
        LocalDate endDate,

        // 基本收支統計
        BigDecimal totalIncome,
        BigDecimal totalExpense,
        BigDecimal balance,

        // 儲蓄率
        BigDecimal savingsRate,

        // 交易筆數
        long transactionCount,
        long incomeCount,
        long expenseCount,

        // 平均每日支出
        BigDecimal averageDailyExpense,

        // 分類統計
        List<CategoryStatistics> incomeCategories,
        List<CategoryStatistics> expenseCategories,

        // 每月收支統計
        List<MonthlyStatistics> monthlyStatistics

) {

    /* ==================================================
       01. 分類統計資料
       ================================================== */

    public record CategoryStatistics(

            String category,

            BigDecimal amount,

            BigDecimal percentage,

            long count

    ) {}


    /* ==================================================
       02. 每月收支統計資料
       ================================================== */

    public record MonthlyStatistics(

            String month,

            BigDecimal income,

            BigDecimal expense,

            BigDecimal balance

    ) {}

}