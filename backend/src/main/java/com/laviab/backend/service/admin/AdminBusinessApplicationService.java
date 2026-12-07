package com.laviab.backend.service.admin;

import com.laviab.backend.dto.response.BusinessApplicationResponse;
import com.laviab.backend.entity.BusinessApplication;
import com.laviab.backend.entity.BusinessDocument;
import com.laviab.backend.entity.Role;
import com.laviab.backend.entity.User;
import com.laviab.backend.enums.BusinessApplicationStatus;
import com.laviab.backend.enums.UserRole;
import com.laviab.backend.exception.DuplicateResourceException;
import com.laviab.backend.exception.ResourceNotFoundException;
import com.laviab.backend.mapper.BusinessApplicationMapper;
import com.laviab.backend.repository.BusinessApplicationRepository;
import com.laviab.backend.repository.BusinessDocumentRepository;
import com.laviab.backend.repository.RoleRepository;
import com.laviab.backend.repository.UserRepository;
import com.laviab.backend.service.notification.NotificationService;
import com.laviab.backend.service.storage.FileStorageService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.List;

@Service
public class AdminBusinessApplicationService {

    private final BusinessApplicationRepository applicationRepository;
    private final BusinessDocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final BusinessApplicationMapper mapper;
    private final FileStorageService storage;
    private final NotificationService notifications;

    public AdminBusinessApplicationService(
            BusinessApplicationRepository applicationRepository,
            BusinessDocumentRepository documentRepository,
            UserRepository userRepository,
            RoleRepository roleRepository,
            BusinessApplicationMapper mapper,
            FileStorageService storage,
            NotificationService notifications
    ) {
        this.applicationRepository = applicationRepository;
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.mapper = mapper;
        this.storage = storage;
        this.notifications = notifications;
    }

    /** Unverified drafts are never shown to admins. */
    @Transactional(readOnly = true)
    public List<BusinessApplicationResponse> list(String status) {
        EnumSet<BusinessApplicationStatus> wanted = EnumSet.of(
                BusinessApplicationStatus.PENDING,
                BusinessApplicationStatus.APPROVED,
                BusinessApplicationStatus.REJECTED);

        if (status != null && !status.isBlank()) {
            BusinessApplicationStatus s = parse(status);
            if (s == BusinessApplicationStatus.DRAFT) {
                throw new IllegalArgumentException("Invalid status");
            }
            wanted = EnumSet.of(s);
        }

        return applicationRepository.findByStatusInOrderByCreatedAtDesc(wanted).stream()
                .map(a -> mapper.toResponse(a, documentRepository.findByApplicationId(a.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public BusinessApplicationResponse get(Long id) {
        BusinessApplication a = find(id);
        return mapper.toResponse(a, documentRepository.findByApplicationId(a.getId()));
    }

    @Transactional(readOnly = true)
    public BusinessDocument getDocument(Long applicationId, Long documentId) {
        find(applicationId);
        return documentRepository.findByIdAndApplicationId(documentId, applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
    }

    public Path documentPath(BusinessDocument d) {
        return storage.resolve(d.getStoredPath());
    }

    @Transactional
    public BusinessApplicationResponse approve(Long id, String adminEmail) {
        BusinessApplication a = find(id);
        requirePending(a);

        if (userRepository.existsByEmail(a.getEmail())) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        Role role = roleRepository.findByName(UserRole.USER)
                .orElseThrow(() -> new IllegalStateException("USER role is missing from the database"));

        User user = new User();
        user.setName(a.getName());
        user.setEmail(a.getEmail());
        user.setPasswordHash(a.getPasswordHash());
        user.setPhone(a.getPhone());
        user.setBusinessName(a.getBusinessName());
        user.setBusinessType(a.getBusinessType());
        user.setRegistrationNo(a.getRegistrationNo());
        user.setCountry(a.getCountry());
        user.setCity(a.getCity());
        user.setAddress(a.getAddress());
        user.setEnabled(true);
        user.getRoles().add(role);
        User saved = userRepository.save(user);

        a.setStatus(BusinessApplicationStatus.APPROVED);
        a.setUserId(saved.getId());
        a.setRejectionReason(null);
        a.setReviewedBy(adminEmail);
        a.setReviewedAt(LocalDateTime.now());
        applicationRepository.save(a);

        notifications.sendApplicationApproved(a);
        return mapper.toResponse(a, documentRepository.findByApplicationId(a.getId()));
    }

    @Transactional
    public BusinessApplicationResponse reject(Long id, String reason, String adminEmail) {
        BusinessApplication a = find(id);
        requirePending(a);

        a.setStatus(BusinessApplicationStatus.REJECTED);
        a.setRejectionReason(reason.trim());
        a.setReviewedBy(adminEmail);
        a.setReviewedAt(LocalDateTime.now());
        applicationRepository.save(a);

        notifications.sendApplicationRejected(a);
        return mapper.toResponse(a, documentRepository.findByApplicationId(a.getId()));
    }

    private BusinessApplication find(Long id) {
        BusinessApplication a = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + id));
        if (a.getStatus() == BusinessApplicationStatus.DRAFT) {
            throw new ResourceNotFoundException("Application not found with ID: " + id);
        }
        return a;
    }

    private void requirePending(BusinessApplication a) {
        if (a.getStatus() != BusinessApplicationStatus.PENDING) {
            throw new IllegalArgumentException("Only pending applications can be reviewed");
        }
    }

    private BusinessApplicationStatus parse(String s) {
        try {
            return BusinessApplicationStatus.valueOf(s.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status");
        }
    }
}
