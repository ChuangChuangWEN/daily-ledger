package com.example.ledger.controller;

import org.springframework.web.bind.annotation.RestController; // 告訴 Spring 這個類別負責接收請求並回傳資料
import org.springframework.web.bind.annotation.GetMapping; // 設定 GET 請求對應的網址

@RestController
public class HelloController {
    @GetMapping("/api/student") // API 網址由 @GetMapping 決定
    public String x(){
        return "Hello";
    }
}
