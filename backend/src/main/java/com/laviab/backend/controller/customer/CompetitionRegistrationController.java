package com.laviab.backend.controller.customer;

import com.laviab.backend.dto.request.CompetitionRegistrationRequest;
import com.laviab.backend.dto.response.RegistrationResponse;
import com.laviab.backend.service.customer.CompetitionRegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/competitions")
public class CompetitionRegistrationController {

    private final CompetitionRegistrationService registrationService;

    public CompetitionRegistrationController(CompetitionRegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(
            @Valid @RequestBody CompetitionRegistrationRequest request
    ) {
        RegistrationResponse res = registrationService.register(request, null);
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @GetMapping("/registrations/{regNo}")
    public ResponseEntity<RegistrationResponse> getRegistrationByNo(@PathVariable String regNo) {
        return ResponseEntity.ok(registrationService.getByRegistrationNo(regNo));
    }
}


