package com.laviab.backend.mapper;

import com.laviab.backend.dto.request.RegisterRequest;
import com.laviab.backend.dto.response.UserResponse;
import com.laviab.backend.entity.User;
import org.springframework.stereotype.Component;

import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class UserMapper {

    public User toEntity(RegisterRequest request, String passwordHash) {
        if (request == null) {
            return null;
        }

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
        user.setPasswordHash(passwordHash);
        user.setPhone(trimToNull(request.getPhone()));
        user.setBusinessName(trimToNull(request.getBusinessName()));
        user.setBusinessType(trimToNull(request.getBusinessType()));
        user.setRegistrationNo(trimToNull(request.getRegistrationNo()));
        user.setCountry(trimToNull(request.getCountry()));
        user.setCity(trimToNull(request.getCity()));
        user.setAddress(trimToNull(request.getAddress()));
        return user;
    }

    public UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }

        Set<String> roles = user.getRoles()
                .stream()
                .map(role -> role.getName().name())
                .collect(Collectors.toSet());

        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getBusinessName(),
                user.getBusinessType(),
                roles
        );
    }

    private String trimToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
