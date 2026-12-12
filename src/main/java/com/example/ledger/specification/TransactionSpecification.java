// 根據使用者實際提供的參數，動態建立查詢條件。
package com.example.ledger.specification;

import com.example.ledger.model.Transaction;

import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class TransactionSpecification {

    public static Specification<Transaction> filter(

            LocalDate startDate,
            LocalDate endDate,
            String type,
            String category,
            String keyword,
            BigDecimal minAmount,
            BigDecimal maxAmount) {

        return (root, query, cb) -> {

            // 儲存所有查詢條件
            List<Predicate> predicates = new ArrayList<>();


            // 01. 起始日期
            if (startDate != null) {

                predicates.add(
                    cb.greaterThanOrEqualTo(
                        root.<LocalDate>get("date"),
                        startDate
                    )
                );
            }


            // 02. 結束日期
            if (endDate != null) {

                predicates.add(
                    cb.lessThanOrEqualTo(
                        root.<LocalDate>get("date"),
                        endDate
                    )
                );
            }


            // 03. 收支類型
            if (type != null && !type.isBlank()) {

                predicates.add(
                    cb.equal(
                        root.get("type"),
                        type
                    )
                );
            }


            // 04. 分類
            if (category != null && !category.isBlank()) {

                predicates.add(
                    cb.equal(
                        root.get("category"),
                        category
                    )
                );
            }


            // 05. 關鍵字
            if (keyword != null && !keyword.isBlank()) {

                // 將 SQL LIKE 特殊字元視為一般文字
                String escaped = keyword.strip()
                    .replace("!", "!!")
                    .replace("%", "!%")
                    .replace("_", "!_");

                String pattern = "%" + escaped + "%";

                predicates.add(
                    cb.or(

                        cb.like(
                            root.<String>get("category"),
                            pattern,
                            '!'
                        ),

                        cb.like(
                            root.<String>get("note"),
                            pattern,
                            '!'
                        )
                    )
                );
            }


            // 06. 最低金額
            if (minAmount != null) {

                predicates.add(
                    cb.greaterThanOrEqualTo(
                        root.<BigDecimal>get("amount"),
                        minAmount
                    )
                );
            }


            // 07. 最高金額
            if (maxAmount != null) {

                predicates.add(
                    cb.lessThanOrEqualTo(
                        root.<BigDecimal>get("amount"),
                        maxAmount
                    )
                );
            }


            // 將所有查詢條件使用 AND 組合
            return cb.and(
                predicates.toArray(new Predicate[0])
            );
        };
    }
}