package com.laviab.backend.controller.admin;

import com.laviab.backend.dto.request.CompetitionRequest;
import com.laviab.backend.dto.response.CompetitionResponse;
import com.laviab.backend.service.admin.AdminCompetitionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/competitions")
public class AdminCompetitionController {

    private final AdminCompetitionService adminCompetitionService;

    public AdminCompetitionController(AdminCompetitionService adminCompetitionService) {
        this.adminCompetitionService = adminCompetitionService;
    }

    @GetMapping
    public ResponseEntity<List<CompetitionResponse>> getAllCompetitions() {
        return ResponseEntity.ok(adminCompetitionService.getAllAdminCompetitions());
    }

    @PostMapping
    public ResponseEntity<CompetitionResponse> createCompetition(
            @Valid @RequestBody CompetitionRequest request
    ) {
        CompetitionResponse created = adminCompetitionService.createCompetition(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CompetitionResponse> updateCompetition(
            @PathVariable Long id,
            @Valid @RequestBody CompetitionRequest request
    ) {
        CompetitionResponse updated = adminCompetitionService.updateCompetition(id, request);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteCompetition(@PathVariable Long id) {
        adminCompetitionService.deleteCompetition(id);
        return ResponseEntity.ok(Map.of("message", "Competition deleted successfully"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<CompetitionResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        String status = body.getOrDefault("status", "UPCOMING");
        CompetitionResponse updated = adminCompetitionService.updateStatus(id, status);
        return ResponseEntity.ok(updated);
    }
}


