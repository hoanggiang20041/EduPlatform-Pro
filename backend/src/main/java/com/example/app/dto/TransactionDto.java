package com.example.app.dto;

import com.example.app.entity.PaymentMethod;
import com.example.app.entity.PaymentStatus;
import com.example.app.entity.Transaction;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class TransactionDto {

    private UUID id;
    private UUID userId;
    private String courseTitle;
    private BigDecimal amount;
    private PaymentStatus status;
    private PaymentMethod method;
    private Instant createdAt;

    public static TransactionDto fromEntity(Transaction tx) {
        TransactionDto dto = new TransactionDto();
        dto.id = tx.getId();
        dto.userId = tx.getUser().getId();
        dto.courseTitle = tx.getCourse().getTitle();
        dto.amount = tx.getAmount();
        dto.status = tx.getStatus();
        dto.method = tx.getMethod();
        dto.createdAt = tx.getCreatedAt();
        return dto;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getCourseTitle() {
        return courseTitle;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public PaymentStatus getStatus() {
        return status;
    }

    public PaymentMethod getMethod() {
        return method;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
