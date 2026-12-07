
package com.laviab.backend.dto.request;

public record VerifyWalletPaymentRequest(
        String razorpayOrderId,
        String razorpayPaymentId,
        String razorpaySignature) {
}
