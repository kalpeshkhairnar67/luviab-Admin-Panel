package com.laviab.backend.service.customer;

import com.laviab.backend.dto.request.CompetitionRegistrationRequest;
import com.laviab.backend.dto.response.RegistrationResponse;
import com.laviab.backend.entity.Competition;
import com.laviab.backend.entity.CompetitionRegistration;
import com.laviab.backend.entity.User;
import com.laviab.backend.exception.ResourceNotFoundException;
import com.laviab.backend.mapper.RegistrationMapper;
import com.laviab.backend.repository.CompetitionRegistrationRepository;
import com.laviab.backend.repository.CompetitionRepository;
import com.laviab.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class CompetitionRegistrationService {

    private final CompetitionRegistrationRepository registrationRepository;
    private final CompetitionRepository competitionRepository;
    private final UserRepository userRepository;
    private final RegistrationMapper registrationMapper;

    public CompetitionRegistrationService(
            CompetitionRegistrationRepository registrationRepository,
            CompetitionRepository competitionRepository,
            UserRepository userRepository,
            RegistrationMapper registrationMapper
    ) {
        this.registrationRepository = registrationRepository;
        this.competitionRepository = competitionRepository;
        this.userRepository = userRepository;
        this.registrationMapper = registrationMapper;
    }

    @Transactional
    public RegistrationResponse register(CompetitionRegistrationRequest request, Long userId) {
        Competition comp = competitionRepository.findById(request.getCompetitionId())
                .orElseThrow(() -> new ResourceNotFoundException("Competition not found with ID: " + request.getCompetitionId()));

        User user = null;
        if (userId != null) {
            user = userRepository.findById(userId).orElse(null);
        }

        String regNo = "LV-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        CompetitionRegistration reg = registrationMapper.toEntity(
                request,
                comp,
                user,
                regNo,
                comp.getFee()
        );

        CompetitionRegistration saved = registrationRepository.save(reg);
        return registrationMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public RegistrationResponse getByRegistrationNo(String regNo) {
        CompetitionRegistration reg = registrationRepository.findByRegistrationNo(regNo)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found with number: " + regNo));
        return registrationMapper.toResponse(reg);
    }
}

