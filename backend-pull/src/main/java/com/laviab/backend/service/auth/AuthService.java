package com.laviab.backend.service.auth;

import com.laviab.backend.dto.request.LoginRequest;
import com.laviab.backend.dto.request.RegisterRequest;
import com.laviab.backend.dto.response.AuthResponse;
import com.laviab.backend.entity.Role;
import com.laviab.backend.entity.User;
import com.laviab.backend.enums.UserRole;
import com.laviab.backend.mapper.UserMapper;
import com.laviab.backend.repository.BusinessApplicationRepository;
import com.laviab.backend.exception.ForbiddenException;
import com.laviab.backend.repository.RoleRepository;
import com.laviab.backend.repository.UserRepository;
import com.laviab.backend.security.JwtService;
import com.laviab.backend.exception.DuplicateResourceException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserMapper userMapper;
    private final BusinessApplicationRepository businessApplicationRepository;

    public AuthService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            UserMapper userMapper,
            BusinessApplicationRepository businessApplicationRepository
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userMapper = userMapper;
        this.businessApplicationRepository = businessApplicationRepository;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException(
                    "An account with this email already exists"
            );
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());
        User user = userMapper.toEntity(request, encodedPassword);

        // Public registration must never grant ADMIN.
        Role userRole = roleRepository.findByName(UserRole.USER)
                .orElseThrow(() -> new IllegalStateException(
                        "USER role is missing from the database"
                ));

        user.getRoles().add(userRole);

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser);

        return new AuthResponse(token, userMapper.toResponse(savedUser));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        // Business applicants have no user account until an admin approves them.
        // Only tell them the status when the password is right.
        if (!userRepository.existsByEmail(email)) {
            businessApplicationRepository.findByEmail(email).ifPresent(a -> {
                if (!passwordEncoder.matches(request.getPassword(), a.getPasswordHash())) {
                    return;
                }
                switch (a.getStatus()) {
                    case DRAFT -> throw new ForbiddenException(
                            "Your registration is not finished. Please complete it from the Register page");
                    case PENDING -> throw new ForbiddenException(
                            "Your application is waiting for admin approval. You can log in once it is approved");
                    case REJECTED -> throw new ForbiddenException(
                            "Your application was rejected"
                                    + (a.getRejectionReason() != null ? ": " + a.getRejectionReason() : "")
                                    + ". You can register again with corrected documents");
                    default -> { }
                }
            });
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Invalid email or password"
                ));

        String token = jwtService.generateToken(user);

        return new AuthResponse(token, userMapper.toResponse(user));
    }
}
