package com.laviab.backend.dto.request;

import java.math.BigDecimal;

public record CreateWalletOrderRequest(BigDecimal amount) {
}