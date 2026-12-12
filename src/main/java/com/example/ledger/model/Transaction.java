package com.example.ledger.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;

import java.math.BigDecimal;
import java.time.LocalDate;

// 宣告為資料庫實體
@Entity

// 指定資料表名稱
@Table(name = "transactions")
public class Transaction {

    // ==========================================
    // 01. 資料欄位
    // ==========================================

    // 主鍵及自動遞增
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 金額：最多9位整數
    @Column(nullable = false, precision = 9, scale = 0)
    private BigDecimal amount;

    // 收支類型
    @Column(nullable = false, length = 2)
    private String type;

    // 記帳日期
    @Column(nullable = false)
    private LocalDate date;

    // 記帳分類
    @Column(nullable = false, length = 10)
    private String category;

    // 是否為自訂分類
    @Column(nullable = false)
    private boolean custom;

    // 備註
    @Column(length = 100)
    private String note;


    // ==========================================
    // 02. 無參數建構子
    // ==========================================

    public Transaction() {
    }


    // ==========================================
    // 03. Getter 與 Setter
    // ==========================================

    // ID
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // 金額
    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    // 收支類型
    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    // 日期
    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    // 分類
    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    // 自訂分類
    public boolean getCustom() {
        return custom;
    }

    public void setCustom(boolean custom) {
        this.custom = custom;
    }

    // 備註
    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }
}