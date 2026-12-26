
package com.demo.productservice.service;

import com.demo.productservice.client.UserClient;
import com.demo.productservice.client.dto.UserResponse;
import com.demo.productservice.dto.payment.*;
import com.demo.productservice.entity.*;
import com.demo.productservice.repository.*;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Set<String> ALLOWED_PAYMENT_METHODS =
            Set.of("MOCK_UPI", "MOCK_CARD", "MOCK_NETBANKING");

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final UserClient userClient;

    public PaymentService(
            PaymentRepository paymentRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductRepository productRepository,
            UserClient userClient) {

        this.paymentRepository = paymentRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.userClient = userClient;
    }

    @Transactional
    public PaymentResponse processPayment(
            Long orderId, PaymentRequest request) {

        // 1. Find order
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException("Order not found"));

        // 2. Verify logged-in user
        UserResponse user = userClient.getCurrentUser();

        if (!order.getUserId().equals(user.getId())) {
            throw new RuntimeException(
                    "You are not allowed to pay for this order");
        }

        // 3. Check order status
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException(
                    "Order is not available for payment");
        }

        // 4. Validate payment method
        String paymentMethod = request.getPaymentMethod();

        if (paymentMethod == null ||
                !ALLOWED_PAYMENT_METHODS.contains(
                        paymentMethod.toUpperCase())) {

            throw new RuntimeException(
                    "Invalid payment method. Allowed: MOCK_UPI, MOCK_CARD, MOCK_NETBANKING");
        }

        // 5. Check existing payment
        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseGet(() -> {
                    Payment newPayment = new Payment();
                    newPayment.setOrder(order);
                    newPayment.setAmount(order.getTotalAmount());
                    newPayment.setStatus(PaymentStatus.PENDING);
                    return newPayment;
                });

        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new RuntimeException(
                    "Payment already completed");
        }

        // 6. Fetch order items
        var orderItems = orderItemRepository.findByOrderId(orderId);

        if (orderItems.isEmpty()) {
            throw new RuntimeException("Order has no items");
        }

        // 7. Validate stock BEFORE payment
        for (OrderItem item : orderItems) {

            Product product = productRepository
                    .findById(item.getProductId())
                    .orElseThrow(() ->
                            new RuntimeException("Product not found"));

            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new RuntimeException(
                        "Product is not available: " + product.getName());
            }

            if (product.getStockQuantity() < item.getQuantity()) {
                throw new RuntimeException(
                        "Insufficient stock for " + product.getName());
            }
        }

        // 8. Set payment method
        payment.setPaymentMethod(paymentMethod.toUpperCase());

        // 9. Simulate payment
        MockPaymentResult result = simulatePayment();

        if (result.isSuccessful()) {

            payment.setStatus(PaymentStatus.SUCCESS);

            payment.setTransactionId(
                    "MOCK-" + UUID.randomUUID());

            order.setStatus(OrderStatus.CONFIRMED);

            // 10. Deduct stock after successful payment
            for (OrderItem item : orderItems) {

                Product product = productRepository
                        .findById(item.getProductId())
                        .orElseThrow(() ->
                                new RuntimeException("Product not found"));

                product.setStockQuantity(
                        product.getStockQuantity() - item.getQuantity());

                productRepository.save(product);
            }

        } else {

            payment.setStatus(PaymentStatus.FAILED);
        }

        // 11. Save payment and order
        paymentRepository.save(payment);
        orderRepository.save(order);

        return mapToResponse(payment);
    }

    private MockPaymentResult simulatePayment() {

        // Currently always simulates successful payment.
        return new MockPaymentResult(
                true, "Mock payment successful");
    }

    private PaymentResponse mapToResponse(Payment payment) {

        PaymentResponse response = new PaymentResponse();

        response.setId(payment.getId());
        response.setOrderId(payment.getOrder().getId());
        response.setAmount(payment.getAmount());
        response.setStatus(payment.getStatus());
        response.setPaymentMethod(payment.getPaymentMethod());
        response.setTransactionId(payment.getTransactionId());
        response.setCreatedAt(payment.getCreatedAt());

        return response;
    }
}
