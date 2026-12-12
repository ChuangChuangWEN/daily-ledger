/*
此檔案負責預算管理的主要邏輯。
- 新增、查詢、修改、刪除預算。
- 驗證月份、分類與金額。
- 防止重複設定預算。
- 從交易紀錄取得實際支出。
- 計算剩餘預算及使用率。
- 判斷預算是否超支。
*/
package com.example.ledger.service;

import com.example.ledger.model.Budget;
import com.example.ledger.model.Transaction;

import com.example.ledger.dto.BudgetResponse;

import com.example.ledger.repository.BudgetRepository;
import com.example.ledger.repository.TransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.math.RoundingMode;

import java.time.YearMonth;
import java.time.format.DateTimeParseException;

import java.util.List;


@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;

    private final TransactionRepository transactionRepository;


    // 建構子注入
    public BudgetService(

        BudgetRepository budgetRepository,

        TransactionRepository transactionRepository

    ) {

        this.budgetRepository = budgetRepository;

        this.transactionRepository = transactionRepository;

    }


    /* ==================================================
       01. 驗證月份
       ================================================== */

    private YearMonth validateMonth(String month) {

        if (month == null ||
            !month.matches("[0-9]{4}-[0-9]{2}")) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "月份格式必須為 YYYY-MM"

            );

        }

        try {

            return YearMonth.parse(month);

        } catch (DateTimeParseException e) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "無效的預算月份"

            );

        }

    }


    /* ==================================================
       02. 驗證預算資料
       ================================================== */

    private void validateBudget(Budget budget) {

        validateMonth(budget.getMonth());


        // 驗證分類

        if (budget.getCategory() == null ||
            budget.getCategory().isBlank()) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "預算分類不得為空"

            );

        }


        budget.setCategory(
            budget.getCategory().trim()
        );


        if (budget.getCategory().length() > 30) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "預算分類不得超過30字"

            );

        }


        // 驗證預算金額

        if (budget.getAmount() == null ||
            budget.getAmount().compareTo(
                BigDecimal.ZERO
            ) <= 0) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "預算金額必須大於0"

            );

        }


        // 限制金額範圍及小數位數

        if (budget.getAmount().compareTo(
                new BigDecimal("999999999")
            ) > 0 ||

            budget.getAmount()
                .stripTrailingZeros().scale() > 2) {

            throw new ResponseStatusException(

                HttpStatus.BAD_REQUEST,

                "預算金額超出限制"

            );

        }

    }


    /* ==================================================
       03. 新增預算
       ================================================== */

    @Transactional
    public BudgetResponse addBudget(Budget budget) {

        validateBudget(budget);


        // 檢查是否重複設定

        if (budgetRepository.existsByMonthAndCategory(

                budget.getMonth(),

                budget.getCategory()

        )) {

            throw new ResponseStatusException(

                HttpStatus.CONFLICT,

                "該月份已存在相同分類的預算"

            );

        }


        // 確保新增資料不使用前端傳入的ID

        budget.setId(null);


        Budget saved = budgetRepository.save(budget);


        return calculateBudget(

            saved,

            transactionRepository.findAll()

        );

    }


    /* ==================================================
       04. 查詢指定月份預算
       ================================================== */

    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgets(String month) {

        validateMonth(month);


        List<Budget> budgets =
            budgetRepository.findByMonth(month);


        List<Transaction> transactions =
            transactionRepository.findAll();


        return budgets.stream()

            .map(budget ->

                calculateBudget(
                    budget,
                    transactions
                )

            )

            .toList();

    }


    /* ==================================================
       05. 修改預算
       ================================================== */

    @Transactional
    public BudgetResponse updateBudget(

        Long id,

        Budget budget

    ) {

        validateBudget(budget);


        Budget existing = budgetRepository

            .findById(id)

            .orElseThrow(() ->

                new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "找不到指定的預算紀錄"

                )

            );


        // 避免修改後產生重複預算

        if (budgetRepository
            .existsByMonthAndCategoryAndIdNot(

                budget.getMonth(),

                budget.getCategory(),

                id

            )) {

            throw new ResponseStatusException(

                HttpStatus.CONFLICT,

                "該月份已存在相同分類的預算"

            );

        }


        existing.setMonth(
            budget.getMonth()
        );

        existing.setCategory(
            budget.getCategory()
        );

        existing.setAmount(
            budget.getAmount()
        );


        Budget saved =
            budgetRepository.save(existing);


        return calculateBudget(

            saved,

            transactionRepository.findAll()

        );

    }


    /* ==================================================
       06. 刪除預算
       ================================================== */

    @Transactional
    public void deleteBudget(Long id) {

        Budget budget = budgetRepository

            .findById(id)

            .orElseThrow(() ->

                new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "找不到指定的預算紀錄"

                )

            );


        budgetRepository.delete(budget);

    }


    /* ==================================================
       07. 計算實際支出
       ================================================== */

    private BigDecimal calculateActualExpense(

        Budget budget,

        List<Transaction> transactions

    ) {

        YearMonth month =
            YearMonth.parse(budget.getMonth());


        return transactions.stream()


            // 只計算支出

            .filter(transaction ->

                "支出".equals(
                    transaction.getType()
                )

            )


            // 只計算指定月份

            .filter(transaction ->

                transaction.getDate() != null &&

                YearMonth.from(
                    transaction.getDate()
                ).equals(month)

            )


            // 總預算計算全部支出
            // 分類預算只計算指定分類

            .filter(transaction ->

                "總預算".equals(
                    budget.getCategory()
                )

                ||

                budget.getCategory().equals(
                    transaction.getCategory()
                )

            )


            // 取得金額

            .map(Transaction::getAmount)

            .filter(amount -> amount != null)


            // 加總所有金額

            .reduce(

                BigDecimal.ZERO,

                BigDecimal::add

            );

    }


    /* ==================================================
       08. 計算預算使用情況
       ================================================== */

    private BudgetResponse calculateBudget(

        Budget budget,

        List<Transaction> transactions

    ) {

        BigDecimal actualExpense =

            calculateActualExpense(
                budget,
                transactions
            );


        // 剩餘預算

        BigDecimal remainingAmount =

            budget.getAmount()
                  .subtract(actualExpense);


        // 預算使用率

        BigDecimal usageRate =

            actualExpense

                .multiply(new BigDecimal("100"))

                .divide(

                    budget.getAmount(),

                    2,

                    RoundingMode.HALF_UP

                );


        // 判斷預算狀態

        String status;


        int comparison = actualExpense.compareTo(
            budget.getAmount()
        );


        if (comparison > 0) {

            status = "已超支";

        }

        else if (comparison == 0) {

            status = "預算用完";

        }

        else if (

            actualExpense.compareTo(

                budget.getAmount().multiply(
                    new BigDecimal("0.8")
                )

            ) >= 0

        ) {

            status = "接近上限";

        }

        else {

            status = "正常";

        }


        // 回傳完整預算資料

        return new BudgetResponse(

            budget.getId(),

            budget.getMonth(),

            budget.getCategory(),

            budget.getAmount(),

            actualExpense,

            remainingAmount,

            usageRate,

            status

        );

    }

}
