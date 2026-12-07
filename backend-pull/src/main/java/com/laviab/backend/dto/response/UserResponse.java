package com.laviab.backend.dto.response;

import java.util.Set;

public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String businessName;
    private String businessType;
    private Set<String> roles;

    public UserResponse() {
    }

    public UserResponse(
            Long id,
            String name,
            String email,
            String phone,
            String businessName,
            String businessType,
            Set<String> roles
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.businessName = businessName;
        this.businessType = businessType;
        this.roles = roles;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public String getBusinessName() {
        return businessName;
    }

    public String getBusinessType() {
        return businessType;
    }

    public Set<String> getRoles() {
        return roles;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setBusinessName(String businessName) {
        this.businessName = businessName;
    }

    public void setBusinessType(String businessType) {
        this.businessType = businessType;
    }

    public void setRoles(Set<String> roles) {
        this.roles = roles;
    }
}