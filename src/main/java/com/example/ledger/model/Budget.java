
package com.example.ledger.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(
    name = "budgets",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {
                "budget_month",
                "category"
            }
        )
    }
)
public class Budget {

    // 預算編號
    @Id
    @GeneratedValue(
        strategy = GenerationType.IDENTITY
    )
    private Long id;


    // 預算月份，例如 2026-12
    @Column(
        name = "budget_month",
        nullable = false,
        length = 7
    )
    private String month;


    // 預算分類
    @Column(
        nullable = false,
        length = 30
    )
    private String category;


    // 預算金額
    @Column(
        nullable = false,
        precision = 12,
        scale = 2
    )
    private BigDecimal amount;


    // 無參數建構子
    public Budget() {
    }


    // Getter 與 Setter

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }


    public String getMonth() {
        return month;
    }

    public void setMonth(String month) {
        this.month = month;
    }


    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }


    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

}
