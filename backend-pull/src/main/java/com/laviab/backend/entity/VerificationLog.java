package com.laviab.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/** Audit trail of verification-code events (sent, failed to send, wrong code, verified). Never stores the code itself. */
@Entity
@Table(
    name = "verification_logs",
    indexes = {
        @Index(name = "idx_verification_logs_app", columnList = "application_id, created_at")
    }
)
public class VerificationLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "application_id", nullable = false)
    private Long applicationId;

    @Column(nullable = false, length = 255)
    private String email;

    @Column(name = "event_type", nullable = false, length = 30)
    private String event;

    @Column(length = 255)
    private String detail;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public VerificationLog() {
    }

    public VerificationLog(Long applicationId, String email, String event, String detail) {
        this.applicationId = applicationId;
        this.email = email;
        this.event = event;
        this.detail = detail != null && detail.length() > 255 ? detail.substring(0, 255) : detail;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public Long getApplicationId() { return applicationId; }
    public String getEmail() { return email; }
    public String getEvent() { return event; }
    public String getDetail() { return detail; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}