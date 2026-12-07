package com.laviab.backend.repository;

import com.laviab.backend.entity.BusinessApplication;
import com.laviab.backend.enums.BusinessApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface BusinessApplicationRepository extends JpaRepository<BusinessApplication, Long> {

    Optional<BusinessApplication> findByDraftToken(String draftToken);

    Optional<BusinessApplication> findByEmail(String email);

    List<BusinessApplication> findByStatusInOrderByCreatedAtDesc(Collection<BusinessApplicationStatus> statuses);
}
