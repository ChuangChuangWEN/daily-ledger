package com.example.ledger.controller;

import com.example.ledger.model.Transaction;
import com.example.ledger.service.TransactionService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService service;

    // 建構子注入 Service
    public TransactionController(
            TransactionService service) {

        this.service = service;
    }


    /* ==================================================
       01. 示範記帳資料
       ================================================== */

    @GetMapping("/demo")
    public Transaction getDemoTransaction() {

        return service.getDemoTransaction();
    }


    /* ==================================================
    FR-003 查詢與篩選記帳紀錄
    ================================================== */

    @GetMapping
    public List<Transaction> getTransactions(

            @RequestParam(required = false)
            String month,

            @RequestParam(required = false)
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate startDate,

            @RequestParam(required = false)
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate endDate,

            @RequestParam(required = false)
            String type,

            @RequestParam(required = false)
            String category,

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            BigDecimal minAmount,

            @RequestParam(required = false)
            BigDecimal maxAmount,

            @RequestParam(defaultValue = "newest")
            String sort) {

        return service.searchTransactions(
            month,
            startDate,
            endDate,
            type,
            category,
            keyword,
            minAmount,
            maxAmount,
            sort
        );
    }


    /* ==================================================
       03. 新增記帳紀錄
       ================================================== */

    @PostMapping
    public Transaction addTransaction(
            @RequestBody Transaction transaction) {

        return service.addTransaction(transaction);
    }


    /* ==================================================
       04. FR-004 修改記帳紀錄
       ================================================== */

    @PutMapping("/{id}")
    public Transaction updateTransaction(
            @PathVariable("id") Long id,
            @RequestBody Transaction transaction) {

        return service.updateTransaction(
            id, transaction
        );
    }


    /* ==================================================
       05. FR-005 刪除記帳紀錄
       ================================================== */

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTransaction(
            @PathVariable("id") Long id) {

        service.deleteTransaction(id);
    }
}