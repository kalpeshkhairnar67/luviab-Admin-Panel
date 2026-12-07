package com.laviab.backend.service.notification;

import com.laviab.backend.entity.BusinessApplication;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class LoggingNotificationService implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationService.class);

    @Override
    public void sendVerificationCode(BusinessApplication a, String code) {
        // DEV ONLY: no email/SMS provider is configured, so the code is written to the server log.
        log.info("[DEV] Verification code for {} / {}: {}", a.getEmail(), a.getPhone(), code);
    }

    @Override
    public void sendApplicationApproved(BusinessApplication a) {
        log.info("Business application approved for {}", a.getEmail());
    }

    @Override
    public void sendApplicationRejected(BusinessApplication a) {
        log.info("Business application rejected for {}: {}", a.getEmail(), a.getRejectionReason());
    }
}
