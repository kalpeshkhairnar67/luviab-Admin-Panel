package com.laviab.backend.controller.auth;

import com.laviab.backend.dto.request.LoginRequest;
import com.laviab.backend.dto.response.AuthResponse;
import com.laviab.backend.service.auth.AuthService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Public self-registration moved to BusinessRegistrationController (/api/auth/business/**):
    // new buyer accounts are created only after an admin approves the application.

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        AuthResponse response = authService.login(request);

        return ResponseEntity.ok(response);
    }
}
