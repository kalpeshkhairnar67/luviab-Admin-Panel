
package com.laviab.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class WalletPaymentRequest {

    @NotBlank(message = "Order reference is required")
    @Size(max = 100, message = "Order reference is too long")
    private String orderReference;

    public WalletPaymentRequest() {
    }

    public String getOrderReference() {
        return orderReference;
    }

    public void setOrderReference(String orderReference) {
        this.orderReference = orderReference;
    }
}
