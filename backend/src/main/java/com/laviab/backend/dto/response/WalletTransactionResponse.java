
package com.laviab.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record WalletTransactionResponse(
        Long id,
        String transactionType,
        BigDecimal amount,
        String status,
        String referenceId,
        String description,
        LocalDateTime createdAt) {
}
