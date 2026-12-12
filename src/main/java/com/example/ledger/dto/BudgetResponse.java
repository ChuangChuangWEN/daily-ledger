//整理後端回傳給前端的預算資料，包含預算金額、實際支出、剩餘金額及使用率


package com.example.ledger.dto;

import java.math.BigDecimal;

public record BudgetResponse(

    Long id,

    String month,

    String category,

    BigDecimal amount,

    BigDecimal actualExpense,

    BigDecimal remainingAmount,

    BigDecimal usageRate,

    String status

) {
}
