package com.example.app.controller;

import com.example.app.dto.CheckoutRequest;
import com.example.app.dto.RevenuePointDto;
import com.example.app.dto.RevenueSummaryDto;
import com.example.app.dto.TransactionDto;
import com.example.app.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<TransactionDto> checkout(@Valid @RequestBody CheckoutRequest request) {
        return ResponseEntity.ok(transactionService.checkout(request));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/transactions")
    public ResponseEntity<List<TransactionDto>> listTransactions() {
        return ResponseEntity.ok(transactionService.listTransactions());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/revenue/summary")
    public ResponseEntity<RevenueSummaryDto> revenueSummary() {
        return ResponseEntity.ok(transactionService.getRevenueSummary());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/revenue/points")
    public ResponseEntity<List<RevenuePointDto>> revenuePoints() {
        return ResponseEntity.ok(transactionService.getRevenuePoints());
    }
}
