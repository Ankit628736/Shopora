
package com.demo.productservice.controller;

import com.demo.productservice.dto.payment.PaymentRequest;
import com.demo.productservice.dto.payment.PaymentResponse;
import com.demo.productservice.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/{orderId}")
    public ResponseEntity<PaymentResponse> processPayment(
            @PathVariable Long orderId,
            @Valid @RequestBody PaymentRequest request) {

        PaymentResponse response =
                paymentService.processPayment(orderId, request);

        return ResponseEntity.ok(response);
    }
}
