
package com.laviab.backend.dto.response;

import java.math.BigDecimal;

public class WalletPaymentResponse {

    private boolean success;
    private String message;
    private BigDecimal amountPaid;
    private BigDecimal remainingBalance;
    private String currency;
    private String orderReference;

    public WalletPaymentResponse() {
    }

    public WalletPaymentResponse(
            boolean success,
            String message,
            BigDecimal amountPaid,
            BigDecimal remainingBalance,
            String currency,
            String orderReference) {

        this.success = success;
        this.message = message;
        this.amountPaid = amountPaid;
        this.remainingBalance = remainingBalance;
        this.currency = currency;
        this.orderReference = orderReference;
    }

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }

    public BigDecimal getAmountPaid() {
        return amountPaid;
    }

    public BigDecimal getRemainingBalance() {
        return remainingBalance;
    }

    public String getCurrency() {
        return currency;
    }

    public String getOrderReference() {
        return orderReference;
    }
}
