package com.demo.productservice.dto.payment;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MockPaymentResult {

    private boolean successful;
    private String message;
}