
package com.example.ledger.repository;

import com.example.ledger.model.Budget;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BudgetRepository
        extends JpaRepository<Budget, Long> {

    // 查詢指定月份的所有預算
    List<Budget> findByMonth(String month);


    // 判斷指定月份與分類是否已有預算
    boolean existsByMonthAndCategory(
        String month,
        String category
    );


    // 修改預算時，排除目前正在修改的紀錄
    boolean existsByMonthAndCategoryAndIdNot(
        String month,
        String category,
        Long id
    );

}
