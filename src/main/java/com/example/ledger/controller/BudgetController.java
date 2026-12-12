
package com.example.ledger.controller;

import com.example.ledger.model.Budget;
import com.example.ledger.dto.BudgetResponse;
import com.example.ledger.service.BudgetService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import java.util.List;


@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService service;


    // 建構子注入

    public BudgetController(BudgetService service) {

        this.service = service;

    }


    /* ==================================================
       01. 查詢預算
       ================================================== */

    @GetMapping
    public List<BudgetResponse> getBudgets(

        @RequestParam("month") String month

    ) {

        return service.getBudgets(month);

    }


    /* ==================================================
       02. 新增預算
       ================================================== */

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BudgetResponse addBudget(

        @RequestBody Budget budget

    ) {

        return service.addBudget(budget);

    }


    /* ==================================================
       03. 修改預算
       ================================================== */

    @PutMapping("/{id}")
    public BudgetResponse updateBudget(

        @PathVariable("id") Long id,

        @RequestBody Budget budget

    ) {

        return service.updateBudget(
            id,
            budget
        );

    }


    /* ==================================================
       04. 刪除預算
       ================================================== */

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBudget(

        @PathVariable("id") Long id

    ) {

        service.deleteBudget(id);

    }

}
