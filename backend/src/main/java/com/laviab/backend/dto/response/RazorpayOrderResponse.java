package com.laviab.backend.dto.response;

public record RazorpayOrderResponse(
        String orderId,
        int amount,
        String currency,
        String keyId) {
}