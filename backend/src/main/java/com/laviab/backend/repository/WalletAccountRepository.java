
package com.laviab.backend.repository;

import com.laviab.backend.entity.WalletAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.Optional;

public interface WalletAccountRepository
                extends JpaRepository<WalletAccount, Long> {

        Optional<WalletAccount> findByUser_Id(Long userId);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT w FROM WalletAccount w WHERE w.user.id = :userId")
        Optional<WalletAccount> findByUserIdForUpdate(
                        @Param("userId") Long userId);
}
