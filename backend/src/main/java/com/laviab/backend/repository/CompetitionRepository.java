package com.laviab.backend.repository;

import com.laviab.backend.entity.Competition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface CompetitionRepository extends JpaRepository<Competition, Long> {

    List<Competition> findByStatusOrderByEventDateAsc(String status);

    List<Competition> findAllByOrderByEventDateAsc();

    List<Competition> findAllByOrderByIdDesc();

    List<Competition> findByEventDateGreaterThanEqualOrderByEventDateAsc(LocalDate date);
}
