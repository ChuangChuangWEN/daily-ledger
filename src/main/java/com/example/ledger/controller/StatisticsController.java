package com.example.ledger.controller;

import com.example.ledger.dto.StatisticsResponse;
import com.example.ledger.service.StatisticsService;

import org.springframework.web.bind.annotation.*;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;


@RestController
@RequestMapping("/api/statistics")
public class StatisticsController {

    private final StatisticsService statisticsService;


    // 建構子注入 Service
    public StatisticsController(

            StatisticsService statisticsService

    ) {

        this.statisticsService = statisticsService;

    }


    /* ==================================================
       01. 取得統計分析資料
       ================================================== */

    @GetMapping
    public StatisticsResponse getStatistics(

            @RequestParam(
                name = "startDate",
                required = false
            )
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate startDate,


            @RequestParam(
                name = "endDate",
                required = false
            )
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate endDate

    ) {

        return statisticsService.getStatistics(

            startDate,

            endDate

        );

    }

}