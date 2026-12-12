// 負責所有統計分析運算，包括收入、支出、結餘、儲蓄率、分類占比及每月趨勢

package com.example.ledger.service;

import com.example.ledger.model.Transaction;
import com.example.ledger.dto.StatisticsResponse;

import com.example.ledger.dto.StatisticsResponse.CategoryStatistics;
import com.example.ledger.dto.StatisticsResponse.MonthlyStatistics;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import java.util.stream.Collectors;


@Service
public class StatisticsService {

    private final TransactionService transactionService;


    // 建構子注入
    public StatisticsService(
            TransactionService transactionService) {

        this.transactionService = transactionService;

    }


    /* ==================================================
       01. 取得完整統計資料
       ================================================== */

    @Transactional(readOnly = true)
    public StatisticsResponse getStatistics(

            LocalDate startDate,
            LocalDate endDate

    ) {

        // 預設統計期間為本月
        YearMonth currentMonth = YearMonth.now();

        if (startDate == null) {

            startDate = currentMonth.atDay(1);

        }

        if (endDate == null) {

            endDate = currentMonth.atEndOfMonth();

        }


        // 驗證日期區間
        if (startDate.isAfter(endDate)) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "起始日期不得晚於結束日期"

            );

        }


        // 限制統計期間最多10年
        if (endDate.isAfter(startDate.plusYears(10))) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "統計期間不得超過10年"

            );

        }


        // 重複利用原本的交易查詢功能
        List<Transaction> transactions =
            transactionService.searchTransactions(

                null,       // month

                startDate,

                endDate,

                null,       // type

                null,       // category

                null,       // keyword

                null,       // minAmount

                null,       // maxAmount

                "oldest"    // sort

            );


        /* ==========================================
           02. 區分收入及支出
           ========================================== */

        List<Transaction> incomeRecords = transactions

            .stream()

            .filter(record ->
                "收入".equals(record.getType())
            )

            .toList();


        List<Transaction> expenseRecords = transactions

            .stream()

            .filter(record ->
                "支出".equals(record.getType())
            )

            .toList();


        /* ==========================================
           03. 計算基本收支統計
           ========================================== */

        BigDecimal totalIncome =
            calculateTotal(incomeRecords);


        BigDecimal totalExpense =
            calculateTotal(expenseRecords);


        BigDecimal balance =
            totalIncome.subtract(totalExpense);


        /* ==========================================
           04. 計算儲蓄率
           ========================================== */

        BigDecimal savingsRate =
            calculatePercentage(
                balance,
                totalIncome
            );


        /* ==========================================
           05. 計算平均每日支出
           ========================================== */

        long totalDays =

            ChronoUnit.DAYS.between(
                startDate,
                endDate
            ) + 1;


        BigDecimal averageDailyExpense =

            totalExpense.divide(

                BigDecimal.valueOf(totalDays),

                2,

                RoundingMode.HALF_UP

            );


        /* ==========================================
           06. 分類統計
           ========================================== */

        List<CategoryStatistics> incomeCategories =

            calculateCategories(

                incomeRecords,

                totalIncome

            );


        List<CategoryStatistics> expenseCategories =

            calculateCategories(

                expenseRecords,

                totalExpense

            );


        /* ==========================================
           07. 每月收支統計
           ========================================== */

        List<MonthlyStatistics> monthlyStatistics =

            calculateMonthlyStatistics(

                transactions,

                startDate,

                endDate

            );


        /* ==========================================
           08. 回傳完整統計結果
           ========================================== */

        return new StatisticsResponse(

            startDate,

            endDate,

            totalIncome,

            totalExpense,

            balance,

            savingsRate,

            transactions.size(),

            incomeRecords.size(),

            expenseRecords.size(),

            averageDailyExpense,

            incomeCategories,

            expenseCategories,

            monthlyStatistics

        );

    }


    /* ==================================================
       09. 計算交易總金額
       ================================================== */

    private BigDecimal calculateTotal(

            List<Transaction> records

    ) {

        return records

            .stream()

            .map(Transaction::getAmount)

            .reduce(

                BigDecimal.ZERO,

                BigDecimal::add

            );

    }


    /* ==================================================
       10. 計算百分比
       ================================================== */

    private BigDecimal calculatePercentage(

            BigDecimal amount,

            BigDecimal total

    ) {

        // 避免除以0
        if (total.compareTo(BigDecimal.ZERO) == 0) {

            return BigDecimal.ZERO;

        }


        return amount

            .multiply(BigDecimal.valueOf(100))

            .divide(

                total,

                2,

                RoundingMode.HALF_UP

            );

    }


    /* ==================================================
       11. 計算分類統計
       ================================================== */

    private List<CategoryStatistics> calculateCategories(

            List<Transaction> records,

            BigDecimal total

    ) {

        // 依照分類進行分組
        Map<String, List<Transaction>> groupedRecords =

            records.stream()

                .collect(

                    Collectors.groupingBy(

                        Transaction::getCategory

                    )

                );


        List<CategoryStatistics> results =

            new ArrayList<>();


        // 逐一計算每個分類
        groupedRecords.forEach((category, items) -> {

            BigDecimal amount =

                calculateTotal(items);


            BigDecimal percentage =

                calculatePercentage(amount, total);


            results.add(

                new CategoryStatistics(

                    category,

                    amount,

                    percentage,

                    items.size()

                )

            );

        });


        // 依照金額由高到低排列
        results.sort(

            Comparator

                .comparing(CategoryStatistics::amount)

                .reversed()

                .thenComparing(CategoryStatistics::category)

        );


        return results;

    }


    /* ==================================================
       12. 計算每月收支統計
       ================================================== */

    private List<MonthlyStatistics> calculateMonthlyStatistics(

            List<Transaction> records,

            LocalDate startDate,

            LocalDate endDate

    ) {

        List<MonthlyStatistics> results =

            new ArrayList<>();


        // 將交易資料依照月份分組
        Map<YearMonth, List<Transaction>> groupedRecords =

            records.stream()

                .collect(

                    Collectors.groupingBy(

                        record ->
                            YearMonth.from(record.getDate())

                    )

                );


        YearMonth current = YearMonth.from(startDate);

        YearMonth end = YearMonth.from(endDate);


        // 逐月計算，沒有資料的月份也保留
        while (!current.isAfter(end)) {

            List<Transaction> monthRecords =

                groupedRecords.getOrDefault(

                    current,

                    List.of()

                );


            // 計算當月收入
            BigDecimal income =

                monthRecords.stream()

                    .filter(record ->
                        "收入".equals(record.getType())
                    )

                    .map(Transaction::getAmount)

                    .reduce(

                        BigDecimal.ZERO,

                        BigDecimal::add

                    );


            // 計算當月支出
            BigDecimal expense =

                monthRecords.stream()

                    .filter(record ->
                        "支出".equals(record.getType())
                    )

                    .map(Transaction::getAmount)

                    .reduce(

                        BigDecimal.ZERO,

                        BigDecimal::add

                    );


            // 計算當月結餘
            BigDecimal balance =

                income.subtract(expense);


            results.add(

                new MonthlyStatistics(

                    current.toString(),

                    income,

                    expense,

                    balance

                )

            );


            // 移動至下一個月份
            current = current.plusMonths(1);

        }


        return results;

    }

}