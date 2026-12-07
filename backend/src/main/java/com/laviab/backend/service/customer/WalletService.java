
package com.laviab.backend.service.customer;

import com.laviab.backend.dto.response.WalletBalanceResponse;
import com.laviab.backend.dto.response.WalletTransactionResponse;
import com.laviab.backend.entity.WalletAccount;
import com.laviab.backend.entity.WalletTransaction;
import com.laviab.backend.repository.WalletAccountRepository;
import com.laviab.backend.repository.WalletTransactionRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class WalletService {

        private final WalletAccountRepository walletAccountRepository;
        private final WalletTransactionRepository walletTransactionRepository;

        public WalletService(
                        WalletAccountRepository walletAccountRepository,
                        WalletTransactionRepository walletTransactionRepository) {

                this.walletAccountRepository = walletAccountRepository;
                this.walletTransactionRepository = walletTransactionRepository;
        }

        // Get wallet balance
        @Transactional(readOnly = true)
        public WalletBalanceResponse getBalance(Long userId) {

                WalletAccount wallet = walletAccountRepository
                                .findByUser_Id(userId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Wallet not found for this user"));

                return new WalletBalanceResponse(
                                wallet.getBalance(),
                                wallet.getCurrency());
        }

        // Get wallet transaction history
        @Transactional(readOnly = true)
        public Page<WalletTransactionResponse> getTransactions(
                        Long userId,
                        int page,
                        int size) {

                if (page < 0) {
                        throw new IllegalArgumentException(
                                        "Page number cannot be negative");
                }

                if (size < 1 || size > 100) {
                        throw new IllegalArgumentException(
                                        "Page size must be between 1 and 100");
                }

                return walletTransactionRepository
                                .findByWallet_User_IdOrderByCreatedAtDesc(
                                                userId,
                                                PageRequest.of(page, size))
                                .map(transaction -> new WalletTransactionResponse(
                                                transaction.getId(),
                                                transaction.getTransactionType(),
                                                transaction.getAmount(),
                                                transaction.getStatus(),
                                                transaction.getReferenceId(),
                                                transaction.getDescription(),
                                                transaction.getCreatedAt()));
        }

        // Debit wallet for product order payment
        @Transactional
        public void debitWallet(
                        Long userId,
                        BigDecimal amount,
                        String referenceId) {

                // Validate amount
                if (amount == null ||
                                amount.compareTo(BigDecimal.ZERO) <= 0) {

                        throw new IllegalArgumentException(
                                        "Invalid payment amount");
                }

                // Validate reference ID
                if (referenceId == null || referenceId.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Reference ID is required");
                }

                // Lock wallet row
                WalletAccount wallet = walletAccountRepository
                                .findByUserIdForUpdate(userId)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "Wallet not found for this user"));

                // Check sufficient balance
                if (wallet.getBalance().compareTo(amount) < 0) {
                        throw new IllegalArgumentException(
                                        "Insufficient wallet balance");
                }

                // Deduct wallet balance
                wallet.setBalance(
                                wallet.getBalance().subtract(amount));

                // Create debit transaction
                WalletTransaction transaction = new WalletTransaction();

                transaction.setWallet(wallet);
                transaction.setTransactionType("DEBIT");
                transaction.setAmount(amount);
                transaction.setStatus("SUCCESS");
                transaction.setReferenceId(referenceId);
                transaction.setDescription("Product order payment");

                // Save transaction and updated wallet
                walletTransactionRepository.save(transaction);
                walletAccountRepository.save(wallet);
        }
}
