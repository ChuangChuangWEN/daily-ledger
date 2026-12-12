//包含原本的 CRUD 業務邏輯，以及資料驗證功能
package com.example.ledger.service;

import com.example.ledger.model.Transaction;
import com.example.ledger.repository.TransactionRepository;
import com.example.ledger.specification.TransactionSpecification;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Sort;


import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;

@Service
public class TransactionService {

    private final TransactionRepository repository;

    // 建構子注入 Repository
    public TransactionService(
            TransactionRepository repository) {

        this.repository = repository;
    }


    /* ==================================================
       01. 示範記帳資料
       ================================================== */

    public Transaction getDemoTransaction() {

        Transaction transaction = new Transaction();

        transaction.setId(1L);
        transaction.setType("支出");
        transaction.setAmount(new BigDecimal("150"));
        transaction.setDate(LocalDate.of(2026, 12, 10));
        transaction.setCategory("餐飲");
        transaction.setCustom(false);
        transaction.setNote("午餐");

        return transaction;
    }


    /* ==================================================
       02. 查詢所有記帳紀錄
       ================================================== */

    public List<Transaction> getTransactions() {

        return repository.findAll();
    }


    /* ==================================================
       03. 新增記帳紀錄
       ================================================== */

    public Transaction addTransaction(
            Transaction transaction) {

        // 驗證資料
        validateTransaction(transaction);

        // 防止使用者自行指定新增紀錄的 ID
        transaction.setId(null);

        // 交由 Repository 儲存
        return repository.save(transaction);
    }


    /* ==================================================
        04. 修改記帳紀錄
        ================================================== */

        @Transactional
        public Transaction updateTransaction(
                Long id,
                Transaction transaction) {

            // 從資料庫取得原始紀錄
            Transaction existing = repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "找不到指定的記帳紀錄"
                    )
                );

            // 驗證修改後的資料
            validateTransaction(transaction);

            // 更新原始紀錄的欄位
            existing.setAmount(transaction.getAmount());
            existing.setType(transaction.getType());
            existing.setDate(transaction.getDate());
            existing.setCategory(transaction.getCategory());
            existing.setCustom(transaction.getCustom());
            existing.setNote(transaction.getNote());

            // 儲存至 MySQL
            return repository.save(existing);
        }


    /* ==================================================
        05. 刪除記帳紀錄
        ================================================== */

        @Transactional
        public void deleteTransaction(Long id) {

            // 確認資料庫中是否存在指定紀錄
            Transaction existing = repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "找不到指定的記帳紀錄"
                    )
                );

            // 從 MySQL 刪除資料
            repository.delete(existing);
        }

    /* ==================================================
        07. 動態查詢與篩選記帳紀錄
        ================================================== */

        @Transactional(readOnly = true)
        public List<Transaction> searchTransactions(

                String month,
                LocalDate startDate,
                LocalDate endDate,
                String type,
                String category,
                String keyword,
                BigDecimal minAmount,
                BigDecimal maxAmount,
                String sort) {


            // ==========================================
            // 01. 驗證月份並轉換日期區間
            // ==========================================

            if (month != null && !month.isBlank()) {

                try {

                    YearMonth yearMonth = YearMonth.parse(month);

                    LocalDate monthStart = yearMonth.atDay(1);

                    LocalDate monthEnd = yearMonth.atEndOfMonth();

                    // 取月份與指定日期區間的交集
                    if (startDate == null ||
                        startDate.isBefore(monthStart)) {

                        startDate = monthStart;
                    }

                    if (endDate == null ||
                        endDate.isAfter(monthEnd)) {

                        endDate = monthEnd;
                    }

                } catch (DateTimeParseException e) {

                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "月份格式必須為 YYYY-MM"
                    );
                }
            }


            // ==========================================
            // 02. 驗證日期區間
            // ==========================================

            if (startDate != null &&
                endDate != null &&
                startDate.isAfter(endDate)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "起始日期不得晚於結束日期"
                );
            }


            // ==========================================
            // 03. 驗證收支類型
            // ==========================================

            if (type != null && !type.isBlank() &&
                !"收入".equals(type) &&
                !"支出".equals(type)) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "收支類型只能為收入或支出"
                );
            }


            // ==========================================
            // 04. 驗證金額區間
            // ==========================================

            if (minAmount != null &&
                minAmount.compareTo(BigDecimal.ZERO) < 0) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "最低金額不得小於0"
                );
            }

            if (maxAmount != null &&
                maxAmount.compareTo(BigDecimal.ZERO) < 0) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "最高金額不得小於0"
                );
            }

            if (minAmount != null &&
                maxAmount != null &&
                minAmount.compareTo(maxAmount) > 0) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "最低金額不得大於最高金額"
                );
            }


            // ==========================================
            // 05. 設定排序方式
            // ==========================================

            if (sort == null || sort.isBlank()) {

                sort = "newest";
            }

            Sort sorting = switch (sort) {

                // 日期由新到舊
                case "newest" ->
                    Sort.by(
                        Sort.Order.desc("date"),
                        Sort.Order.desc("id")
                    );

                // 日期由舊到新
                case "oldest" ->
                    Sort.by(
                        Sort.Order.asc("date"),
                        Sort.Order.asc("id")
                    );

                // 金額由高到低
                case "amount_desc" ->
                    Sort.by(
                        Sort.Order.desc("amount"),
                        Sort.Order.desc("id")
                    );

                // 金額由低到高
                case "amount_asc" ->
                    Sort.by(
                        Sort.Order.asc("amount"),
                        Sort.Order.asc("id")
                    );

                default ->
                    throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "不支援的排序方式"
                    );
            };


            // ==========================================
            // 06. 執行資料庫查詢
            // ==========================================

            return repository.findAll(

                TransactionSpecification.filter(
                    startDate,
                    endDate,
                    type,
                    category,
                    keyword,
                    minAmount,
                    maxAmount
                ),

                sorting
            );
        }


    /* ==================================================
        後端資料驗證
       ================================================== */

    private void validateTransaction(
            Transaction transaction) {

        // 1. 驗證記帳物件
        if (transaction == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "記帳資料不得為空"
            );
        }

        // 2. 驗證金額是否大於0
        if (transaction.getAmount() == null ||
            transaction.getAmount()
                .compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "金額必須大於0"
            );
        }

        // 3. 驗證金額是否為整數
        if (transaction.getAmount()
                .stripTrailingZeros().scale() > 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "金額必須為整數"
            );
        }

        // 4. 驗證金額是否超過9位數
        if (transaction.getAmount().compareTo(
                new BigDecimal("999999999")) > 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "金額不得超過9位數"
            );
        }

        // 5. 驗證收支類型
        if (!"收入".equals(transaction.getType()) &&
            !"支出".equals(transaction.getType())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "收支類型只能為收入或支出"
            );
        }

        // 6. 驗證日期
        if (transaction.getDate() == null) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "日期不得為空"
            );
        }

        // 7. 驗證分類是否為空
        if (transaction.getCategory() == null ||
            transaction.getCategory().isBlank()) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "分類不得為空"
            );
        }

        // 移除分類前後空白
        transaction.setCategory(
            transaction.getCategory().strip()
        );

        // 8. 驗證分類長度
        if (transaction.getCategory().length() > 10) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "分類不得超過10字"
            );
        }

        // 9. 驗證預設分類
        if (!transaction.getCustom()) {

            List<String> allowedCategories;

            if ("收入".equals(transaction.getType())) {

                allowedCategories = List.of(
                    "薪資", "獎金", "投資"
                );

            } else {

                allowedCategories = List.of(
                    "餐飲", "交通", "購物",
                    "娛樂", "生活", "醫療"
                );
            }

            if (!allowedCategories.contains(
                    transaction.getCategory())) {

                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "分類不符合收支類型"
                );
            }
        }

        // 10. 驗證備註長度
        if (transaction.getNote() != null &&
            transaction.getNote().length() > 100) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "備註不得超過100字"
            );
        }

        // 未填寫備註時設定為空字串
        if (transaction.getNote() == null) {

            transaction.setNote("");
        }
    }
}