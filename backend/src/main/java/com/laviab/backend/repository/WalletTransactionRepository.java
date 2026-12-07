
package com.laviab.backend.repository;

import com.laviab.backend.entity.WalletTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WalletTransactionRepository
                extends JpaRepository<WalletTransaction, Long> {

        Page<WalletTransaction> findByWallet_User_IdOrderByCreatedAtDesc(
                        Long userId,
                        Pageable pageable);

        // Check whether this Razorpay payment was already credited
        boolean existsByReferenceId(String referenceId);
}
