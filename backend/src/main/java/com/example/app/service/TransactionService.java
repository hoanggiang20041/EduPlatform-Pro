package com.example.app.service;

import com.example.app.dto.CheckoutRequest;
import com.example.app.dto.RevenuePointDto;
import com.example.app.dto.RevenueSummaryDto;
import com.example.app.dto.TransactionDto;
import com.example.app.entity.Course;
import com.example.app.entity.Enrollment;
import com.example.app.entity.EnrollmentStatus;
import com.example.app.entity.PaymentStatus;
import com.example.app.entity.Transaction;
import com.example.app.entity.User;
import com.example.app.exception.BadRequestException;
import com.example.app.exception.ResourceNotFoundException;
import com.example.app.repository.CourseRepository;
import com.example.app.repository.EnrollmentRepository;
import com.example.app.repository.TransactionRepository;
import com.example.app.security.SecurityUtils;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CourseRepository courseRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final UserService userService;

    public TransactionService(TransactionRepository transactionRepository,
                              CourseRepository courseRepository,
                              EnrollmentRepository enrollmentRepository,
                              UserService userService) {
        this.transactionRepository = transactionRepository;
        this.courseRepository = courseRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.userService = userService;
    }

    public TransactionDto checkout(CheckoutRequest request) {
        String email = SecurityUtils.getCurrentUserEmail();
        if (email == null) {
            throw new BadRequestException("Unauthenticated request");
        }

        User user = userService.getByEmail(email);
        Course course = courseRepository.findById(request.getCourseId())
            .orElseThrow(() -> new ResourceNotFoundException("Course not found"));

        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setCourse(course);
        tx.setAmount(course.getPrice());
        tx.setMethod(request.getMethod());
        tx.setStatus(PaymentStatus.SUCCESS);
        transactionRepository.save(tx);

        Enrollment enrollment = enrollmentRepository.findByUserIdAndCourseId(user.getId(), course.getId())
            .orElseGet(() -> {
                Enrollment e = new Enrollment();
                e.setUser(user);
                e.setCourse(course);
                e.setTotalLessons(course.getTotalLessons());
                return e;
            });
        enrollment.setStatus(EnrollmentStatus.APPROVED);
        enrollmentRepository.save(enrollment);

        return TransactionDto.fromEntity(tx);
    }

    public List<TransactionDto> listTransactions() {
        return transactionRepository.findAll().stream()
            .sorted(Comparator.comparing(Transaction::getCreatedAt).reversed())
            .map(TransactionDto::fromEntity)
            .collect(Collectors.toList());
    }

    public RevenueSummaryDto getRevenueSummary() {
        List<Transaction> transactions = transactionRepository.findAll();
        BigDecimal total = transactions.stream()
            .filter(tx -> tx.getStatus() == PaymentStatus.SUCCESS)
            .map(Transaction::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long success = transactions.stream().filter(tx -> tx.getStatus() == PaymentStatus.SUCCESS).count();
        long failed = transactions.stream().filter(tx -> tx.getStatus() == PaymentStatus.FAILED).count();

        return new RevenueSummaryDto(total, success, failed);
    }

    public List<RevenuePointDto> getRevenuePoints() {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/yyyy").withZone(ZoneId.systemDefault());
        Map<String, BigDecimal> grouped = transactionRepository.findAll().stream()
            .filter(tx -> tx.getStatus() == PaymentStatus.SUCCESS)
            .collect(Collectors.groupingBy(
                tx -> formatter.format(tx.getCreatedAt()),
                Collectors.mapping(Transaction::getAmount, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));

        return grouped.entrySet().stream()
            .sorted(Map.Entry.comparingByKey())
            .map(entry -> new RevenuePointDto(entry.getKey(), entry.getValue()))
            .collect(Collectors.toList());
    }
}
