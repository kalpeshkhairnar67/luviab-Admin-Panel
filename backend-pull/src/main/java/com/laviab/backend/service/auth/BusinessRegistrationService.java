// // package com.laviab.backend.service.auth;

// // import com.laviab.backend.dto.request.BusinessStartRequest;
// // import com.laviab.backend.dto.response.BusinessStartResponse;
// // import com.laviab.backend.dto.response.CodeSentResponse;
// // import com.laviab.backend.entity.BusinessApplication;
// // import com.laviab.backend.entity.BusinessDocument;
// // import com.laviab.backend.enums.BusinessApplicationStatus;
// // import com.laviab.backend.enums.BusinessDocumentType;
// // import com.laviab.backend.exception.DuplicateResourceException;
// // import com.laviab.backend.exception.ResourceNotFoundException;
// // import com.laviab.backend.repository.BusinessApplicationRepository;
// // import com.laviab.backend.repository.BusinessDocumentRepository;
// // import com.laviab.backend.repository.UserRepository;
// // import com.laviab.backend.service.notification.NotificationService;
// // import com.laviab.backend.service.storage.FileStorageService;
// // import org.springframework.beans.factory.annotation.Value;
// // import org.springframework.security.crypto.password.PasswordEncoder;
// // import org.springframework.stereotype.Service;
// // import org.springframework.transaction.annotation.Transactional;
// // import org.springframework.web.multipart.MultipartFile;

// // import java.io.IOException;
// // import java.security.SecureRandom;
// // import java.time.Duration;
// // import java.time.LocalDateTime;
// // import java.util.Base64;
// // import java.util.List;
// // import java.util.Locale;

// // /**
// //  * Public business registration:
// //  * 1) start (details)  2) documents (+ code is sent)  3) verify code -> PENDING, admin reviews.
// //  */
// // @Service
// // public class BusinessRegistrationService {

// //     private static final long MAX_FILE_BYTES = 5L * 1024 * 1024;
// //     private static final int MAX_CODE_ATTEMPTS = 5;
// //     private static final long RESEND_COOLDOWN_SECONDS = 30;
// //     private static final SecureRandom RANDOM = new SecureRandom();

// //     private final BusinessApplicationRepository applicationRepository;
// //     private final BusinessDocumentRepository documentRepository;
// //     private final UserRepository userRepository;
// //     private final PasswordEncoder passwordEncoder;
// //     private final FileStorageService storage;
// //     private final NotificationService notifications;
// //     private final boolean demoMode;
// //     private final long codeTtlMinutes;

// //     public BusinessRegistrationService(
// //             BusinessApplicationRepository applicationRepository,
// //             BusinessDocumentRepository documentRepository,
// //             UserRepository userRepository,
// //             PasswordEncoder passwordEncoder,
// //             FileStorageService storage,
// //             NotificationService notifications,
// //             @Value("${app.verification.demo-mode:false}") boolean demoMode,
// //             @Value("${app.verification.code-ttl-minutes:10}") long codeTtlMinutes
// //     ) {
// //         this.applicationRepository = applicationRepository;
// //         this.documentRepository = documentRepository;
// //         this.userRepository = userRepository;
// //         this.passwordEncoder = passwordEncoder;
// //         this.storage = storage;
// //         this.notifications = notifications;
// //         this.demoMode = demoMode;
// //         this.codeTtlMinutes = codeTtlMinutes;
// //     }

// //     // ---------- Step 1: business details ----------

// //     @Transactional
// //     public BusinessStartResponse start(BusinessStartRequest req) {
// //         String email = req.getEmail().trim().toLowerCase(Locale.ROOT);

// //         if (userRepository.existsByEmail(email)) {
// //             throw new DuplicateResourceException("An account with this email already exists");
// //         }

// //         BusinessApplication app = applicationRepository.findByEmail(email).orElse(null);

// //         if (app != null) {
// //             switch (app.getStatus()) {
// //                 case PENDING -> throw new DuplicateResourceException(
// //                         "An application with this email is already under review");
// //                 case APPROVED -> throw new DuplicateResourceException(
// //                         "An account with this email already exists");
// //                 default -> clearDocuments(app); // DRAFT or REJECTED: start again
// //             }
// //         } else {
// //             app = new BusinessApplication();
// //             app.setEmail(email);
// //         }

// //         app.setName(req.getName().trim());
// //         app.setPhone(req.getPhone().trim());
// //         app.setPasswordHash(passwordEncoder.encode(req.getPassword()));
// //         app.setBusinessName(req.getBusinessName().trim());
// //         app.setBusinessType(blankToNull(req.getBusinessType()));
// //         app.setRegistrationNo(req.getRegistrationNo().trim());
// //         app.setCountry(req.getCountry().trim());
// //         app.setCity(req.getCity().trim());
// //         app.setAddress(req.getAddress().trim());
// //         app.setStatus(BusinessApplicationStatus.DRAFT);
// //         app.setDraftToken(newToken());
// //         app.setVerificationCodeHash(null);
// //         app.setCodeExpiresAt(null);
// //         app.setCodeSentAt(null);
// //         app.setCodeAttempts(0);
// //         app.setVerifiedAt(null);
// //         app.setRejectionReason(null);
// //         app.setReviewedBy(null);
// //         app.setReviewedAt(null);

// //         BusinessApplication saved = applicationRepository.save(app);
// //         return new BusinessStartResponse(saved.getDraftToken());
// //     }

// //     // ---------- Step 2: documents (then the code is sent) ----------

// //     @Transactional
// //     public CodeSentResponse uploadDocuments(
// //             String token,
// //             MultipartFile tradeLicense,
// //             MultipartFile businessRegistration,
// //             MultipartFile idProof
// //     ) {
// //         BusinessApplication app = draftByToken(token);

// //         if (isEmpty(tradeLicense)) {
// //             throw new IllegalArgumentException("Trade license is required");
// //         }
// //         if (isEmpty(idProof)) {
// //             throw new IllegalArgumentException("ID proof is required");
// //         }

// //         // Validate everything first, so nothing is saved if one file is bad.
// //         Checked trade = check(tradeLicense, "Trade license");
// //         Checked reg = isEmpty(businessRegistration) ? null : check(businessRegistration, "Business registration");
// //         Checked id = check(idProof, "ID proof");

// //         clearDocuments(app);
// //         save(app, BusinessDocumentType.TRADE_LICENSE, trade);
// //         if (reg != null) {
// //             save(app, BusinessDocumentType.BUSINESS_REGISTRATION, reg);
// //         }
// //         save(app, BusinessDocumentType.ID_PROOF, id);

// //         return issueCode(app);
// //     }

// //     // ---------- Resend ----------

// //     @Transactional
// //     public CodeSentResponse resendCode(String token) {
// //         BusinessApplication app = draftByToken(token);
// //         requireDocuments(app);

// //         if (app.getCodeSentAt() != null) {
// //             long since = Duration.between(app.getCodeSentAt(), LocalDateTime.now()).getSeconds();
// //             if (since < RESEND_COOLDOWN_SECONDS) {
// //                 throw new IllegalArgumentException(
// //                         "Please wait " + (RESEND_COOLDOWN_SECONDS - since) + " seconds before requesting a new code");
// //             }
// //         }
// //         return issueCode(app);
// //     }

// //     // ---------- Step 3: verify -> pending admin review ----------

// //     // noRollbackFor: a wrong code must still save the attempt counter.
// //     @Transactional(noRollbackFor = IllegalArgumentException.class)
// //     public void verify(String token, String code) {
// //         BusinessApplication app = draftByToken(token);
// //         requireDocuments(app);

// //         if (app.getVerificationCodeHash() == null || app.getCodeExpiresAt() == null) {
// //             throw new IllegalArgumentException("Please request a verification code first");
// //         }
// //         if (LocalDateTime.now().isAfter(app.getCodeExpiresAt())) {
// //             throw new IllegalArgumentException("This code has expired. Please request a new one");
// //         }
// //         if (app.getCodeAttempts() >= MAX_CODE_ATTEMPTS) {
// //             throw new IllegalArgumentException("Too many wrong attempts. Please request a new code");
// //         }

// //         if (!passwordEncoder.matches(code.trim(), app.getVerificationCodeHash())) {
// //             app.setCodeAttempts(app.getCodeAttempts() + 1);
// //             applicationRepository.save(app);
// //             int left = MAX_CODE_ATTEMPTS - app.getCodeAttempts();
// //             throw new IllegalArgumentException(left > 0
// //                     ? "Incorrect code. " + left + (left == 1 ? " attempt" : " attempts") + " left"
// //                     : "Too many wrong attempts. Please request a new code");
// //         }

// //         app.setStatus(BusinessApplicationStatus.PENDING);
// //         app.setVerifiedAt(LocalDateTime.now());
// //         app.setVerificationCodeHash(null);
// //         app.setCodeExpiresAt(null);
// //         applicationRepository.save(app);
// //     }

// //     // ---------- helpers ----------

// //     private CodeSentResponse issueCode(BusinessApplication app) {
// //         String code = String.format("%06d", RANDOM.nextInt(1_000_000));
// //         app.setVerificationCodeHash(passwordEncoder.encode(code));
// //         app.setCodeSentAt(LocalDateTime.now());
// //         app.setCodeExpiresAt(LocalDateTime.now().plusMinutes(codeTtlMinutes));
// //         app.setCodeAttempts(0);
// //         applicationRepository.save(app);

// //         notifications.sendVerificationCode(app, code);

// //         return new CodeSentResponse(
// //                 "Verification code sent",
// //                 app.getEmail(),
// //                 app.getPhone(),
// //                 demoMode ? code : null
// //         );
// //     }

// //     private BusinessApplication draftByToken(String token) {
// //         BusinessApplication app = applicationRepository.findByDraftToken(token)
// //                 .orElseThrow(() -> new ResourceNotFoundException(
// //                         "Registration session not found. Please start again"));
// //         if (app.getStatus() != BusinessApplicationStatus.DRAFT) {
// //             throw new IllegalArgumentException("This application has already been submitted");
// //         }
// //         return app;
// //     }

// //     private void requireDocuments(BusinessApplication app) {
// //         List<BusinessDocument> docs = documentRepository.findByApplicationId(app.getId());
// //         boolean trade = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.TRADE_LICENSE);
// //         boolean id = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.ID_PROOF);
// //         if (!trade || !id) {
// //             throw new IllegalArgumentException("Please upload the required documents first");
// //         }
// //     }

// //     private void clearDocuments(BusinessApplication app) {
// //         if (app.getId() == null) {
// //             return;
// //         }
// //         List<BusinessDocument> old = documentRepository.findByApplicationId(app.getId());
// //         if (!old.isEmpty()) {
// //             documentRepository.deleteAll(old);
// //             documentRepository.flush(); // delete before insert (unique app + type)
// //             old.forEach(d -> storage.delete(d.getStoredPath()));
// //         }
// //     }

// //     private void save(BusinessApplication app, BusinessDocumentType type, Checked c) {
// //         BusinessDocument d = new BusinessDocument();
// //         d.setApplicationId(app.getId());
// //         d.setDocType(type);
// //         d.setOriginalName(c.name);
// //         d.setContentType(c.contentType);
// //         d.setSizeBytes(c.bytes.length);
// //         d.setStoredPath(storage.store(app.getId(), c.bytes, c.extension));
// //         documentRepository.save(d);
// //     }

// //     private record Checked(byte[] bytes, String name, String contentType, String extension) {
// //     }

// //     private Checked check(MultipartFile file, String label) {
// //         if (file.getSize() > MAX_FILE_BYTES) {
// //             throw new IllegalArgumentException(label + " must be under 5 MB");
// //         }
// //         String original = cleanName(file.getOriginalFilename());
// //         if (!original.toLowerCase(Locale.ROOT).matches(".*\\.(pdf|jpe?g|png)$")) {
// //             throw new IllegalArgumentException(label + ": only PDF, JPG or PNG files are allowed");
// //         }
// //         byte[] bytes;
// //         try {
// //             bytes = file.getBytes();
// //         } catch (IOException e) {
// //             throw new IllegalArgumentException(label + " could not be read");
// //         }
// //         // Decide the real type from the file content, not from the name or the browser's header.
// //         if (startsWith(bytes, '%', 'P', 'D', 'F')) {
// //             return new Checked(bytes, original, "application/pdf", "pdf");
// //         }
// //         if (startsWith(bytes, 0xFF, 0xD8, 0xFF)) {
// //             return new Checked(bytes, original, "image/jpeg", "jpg");
// //         }
// //         if (startsWith(bytes, 0x89, 'P', 'N', 'G')) {
// //             return new Checked(bytes, original, "image/png", "png");
// //         }
// //         throw new IllegalArgumentException(label + ": the file is not a valid PDF, JPG or PNG");
// //     }

// //     private static boolean startsWith(byte[] b, int... sig) {
// //         if (b.length < sig.length) {
// //             return false;
// //         }
// //         for (int i = 0; i < sig.length; i++) {
// //             if ((b[i] & 0xFF) != sig[i]) {
// //                 return false;
// //             }
// //         }
// //         return true;
// //     }

// //     private static String cleanName(String name) {
// //         String n = name == null ? "file" : name;
// //         n = n.replace('\\', '/');
// //         n = n.substring(n.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "").trim();
// //         if (n.isEmpty()) {
// //             n = "file";
// //         }
// //         return n.length() > 200 ? n.substring(n.length() - 200) : n;
// //     }

// //     private static boolean isEmpty(MultipartFile f) {
// //         return f == null || f.isEmpty();
// //     }

// //     private static String blankToNull(String s) {
// //         return s == null || s.isBlank() ? null : s.trim();
// //     }

// //     private static String newToken() {
// //         byte[] b = new byte[32];
// //         RANDOM.nextBytes(b);
// //         return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
// //     }
// // }



// package com.laviab.backend.service.auth;

// import com.laviab.backend.dto.request.BusinessStartRequest;
// import com.laviab.backend.dto.response.BusinessStartResponse;
// import com.laviab.backend.dto.response.CodeSentResponse;
// import com.laviab.backend.entity.BusinessApplication;
// import com.laviab.backend.entity.BusinessDocument;
// import com.laviab.backend.entity.Role;
// import com.laviab.backend.entity.User;
// import com.laviab.backend.entity.VerificationLog;
// import com.laviab.backend.enums.BusinessApplicationStatus;
// import com.laviab.backend.enums.BusinessDocumentType;
// import com.laviab.backend.enums.UserRole;
// import com.laviab.backend.exception.BusinessException;
// import com.laviab.backend.exception.DuplicateResourceException;
// import com.laviab.backend.exception.ResourceNotFoundException;
// import com.laviab.backend.repository.BusinessApplicationRepository;
// import com.laviab.backend.repository.BusinessDocumentRepository;
// import com.laviab.backend.repository.RoleRepository;
// import com.laviab.backend.repository.UserRepository;
// import com.laviab.backend.repository.VerificationLogRepository;
// import com.laviab.backend.service.notification.NotificationService;
// import com.laviab.backend.service.storage.FileStorageService;
// import org.springframework.beans.factory.annotation.Value;
// import org.springframework.security.crypto.password.PasswordEncoder;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;
// import org.springframework.web.multipart.MultipartFile;

// import java.io.IOException;
// import java.security.SecureRandom;
// import java.time.Duration;
// import java.time.LocalDateTime;
// import java.util.Base64;
// import java.util.List;
// import java.util.Locale;

// /**
//  * Public business registration:
//  * 1) start (details)  2) documents (+ code is sent)  3) verify code -> PENDING, admin reviews.
//  */
// @Service
// public class BusinessRegistrationService {

//     private static final long MAX_FILE_BYTES = 5L * 1024 * 1024;
//     private static final int MAX_CODE_ATTEMPTS = 5;
//     private static final long RESEND_COOLDOWN_SECONDS = 30;
//     private static final SecureRandom RANDOM = new SecureRandom();

//     private final BusinessApplicationRepository applicationRepository;
//     private final BusinessDocumentRepository documentRepository;
//     private final UserRepository userRepository;
//     private final RoleRepository roleRepository;
//     private final boolean autoApprove;
//     private final VerificationLogRepository verificationLogRepository;
//     private final PasswordEncoder passwordEncoder;
//     private final FileStorageService storage;
//     private final NotificationService notifications;
//     private final boolean demoMode;
//     private final long codeTtlMinutes;

//     public BusinessRegistrationService(
//             BusinessApplicationRepository applicationRepository,
//             BusinessDocumentRepository documentRepository,
//             UserRepository userRepository,
//             RoleRepository roleRepository,
//             VerificationLogRepository verificationLogRepository,
//             PasswordEncoder passwordEncoder,
//             FileStorageService storage,
//             NotificationService notifications,
//             @Value("${app.business.auto-approve:true}") boolean autoApprove,
//             @Value("${app.verification.demo-mode:false}") boolean demoMode,
//             @Value("${app.verification.code-ttl-minutes:10}") long codeTtlMinutes
//     ) {
//         this.applicationRepository = applicationRepository;
//         this.documentRepository = documentRepository;
//         this.userRepository = userRepository;
//         this.roleRepository = roleRepository;
//         this.autoApprove = autoApprove;
//         this.verificationLogRepository = verificationLogRepository;
//         this.passwordEncoder = passwordEncoder;
//         this.storage = storage;
//         this.notifications = notifications;
//         this.demoMode = demoMode;
//         this.codeTtlMinutes = codeTtlMinutes;
//     }

//     // ---------- Step 1: business details ----------

//     @Transactional
//     public BusinessStartResponse start(BusinessStartRequest req) {
//         String email = req.getEmail().trim().toLowerCase(Locale.ROOT);

//         if (userRepository.existsByEmail(email)) {
//             throw new DuplicateResourceException("An account with this email already exists");
//         }

//         BusinessApplication app = applicationRepository.findByEmail(email).orElse(null);

//         if (app != null) {
//             switch (app.getStatus()) {
//                 case PENDING -> throw new DuplicateResourceException(
//                         "An application with this email is already under review");
//                 case APPROVED -> throw new DuplicateResourceException(
//                         "An account with this email already exists");
//                 default -> clearDocuments(app); // DRAFT or REJECTED: start again
//             }
//         } else {
//             app = new BusinessApplication();
//             app.setEmail(email);
//         }

//         app.setName(req.getName().trim());
//         app.setPhone(req.getPhone().trim());
//         app.setPasswordHash(passwordEncoder.encode(req.getPassword()));
//         app.setBusinessName(req.getBusinessName().trim());
//         app.setBusinessType(blankToNull(req.getBusinessType()));
//         app.setRegistrationNo(req.getRegistrationNo().trim());
//         app.setCountry(req.getCountry().trim());
//         app.setCity(req.getCity().trim());
//         app.setAddress(req.getAddress().trim());
//         app.setStatus(BusinessApplicationStatus.DRAFT);
//         app.setDraftToken(newToken());
//         app.setVerificationCodeHash(null);
//         app.setCodeExpiresAt(null);
//         app.setCodeSentAt(null);
//         app.setCodeAttempts(0);
//         app.setVerifiedAt(null);
//         app.setRejectionReason(null);
//         app.setReviewedBy(null);
//         app.setReviewedAt(null);

//         BusinessApplication saved = applicationRepository.save(app);
//         return new BusinessStartResponse(saved.getDraftToken());
//     }

//     // ---------- Step 2: documents (then the code is sent) ----------

//     // noRollbackFor: if the email cannot be sent, the uploaded documents stay saved and the user can press Resend.
//     @Transactional(noRollbackFor = BusinessException.class)
//     public CodeSentResponse uploadDocuments(
//             String token,
//             MultipartFile tradeLicense,
//             MultipartFile businessRegistration,
//             MultipartFile idProof
//     ) {
//         BusinessApplication app = draftByToken(token);

//         if (isEmpty(tradeLicense)) {
//             throw new IllegalArgumentException("Trade license is required");
//         }
//         if (isEmpty(idProof)) {
//             throw new IllegalArgumentException("ID proof is required");
//         }

//         // Validate everything first, so nothing is saved if one file is bad.
//         Checked trade = check(tradeLicense, "Trade license");
//         Checked reg = isEmpty(businessRegistration) ? null : check(businessRegistration, "Business registration");
//         Checked id = check(idProof, "ID proof");

//         clearDocuments(app);
//         save(app, BusinessDocumentType.TRADE_LICENSE, trade);
//         if (reg != null) {
//             save(app, BusinessDocumentType.BUSINESS_REGISTRATION, reg);
//         }
//         save(app, BusinessDocumentType.ID_PROOF, id);

//         return issueCode(app);
//     }

//     // ---------- Resend ----------

//     @Transactional(noRollbackFor = BusinessException.class)
//     public CodeSentResponse resendCode(String token) {
//         BusinessApplication app = draftByToken(token);
//         requireDocuments(app);

//         if (app.getCodeSentAt() != null) {
//             long since = Duration.between(app.getCodeSentAt(), LocalDateTime.now()).getSeconds();
//             if (since < RESEND_COOLDOWN_SECONDS) {
//                 throw new IllegalArgumentException(
//                         "Please wait " + (RESEND_COOLDOWN_SECONDS - since) + " seconds before requesting a new code");
//             }
//         }
//         return issueCode(app);
//     }

//     // ---------- Step 3: verify -> pending admin review ----------

//     // noRollbackFor: a wrong code must still save the attempt counter.
//     @Transactional(noRollbackFor = IllegalArgumentException.class)
//     public void verify(String token, String code) {
//         BusinessApplication app = draftByToken(token);
//         requireDocuments(app);

//         if (app.getVerificationCodeHash() == null || app.getCodeExpiresAt() == null) {
//             throw new IllegalArgumentException("Please request a verification code first");
//         }
//         if (LocalDateTime.now().isAfter(app.getCodeExpiresAt())) {
//             throw new IllegalArgumentException("This code has expired. Please request a new one");
//         }
//         if (app.getCodeAttempts() >= MAX_CODE_ATTEMPTS) {
//             throw new IllegalArgumentException("Too many wrong attempts. Please request a new code");
//         }

//         if (!passwordEncoder.matches(code.trim(), app.getVerificationCodeHash())) {
//             app.setCodeAttempts(app.getCodeAttempts() + 1);
//             applicationRepository.save(app);
//             logEvent(app, "WRONG_CODE", "Attempt " + app.getCodeAttempts() + " of " + MAX_CODE_ATTEMPTS);
//             int left = MAX_CODE_ATTEMPTS - app.getCodeAttempts();
//             throw new IllegalArgumentException(left > 0
//                     ? "Incorrect code. " + left + (left == 1 ? " attempt" : " attempts") + " left"
//                     : "Too many wrong attempts. Please request a new code");
//         }

//         app.setVerifiedAt(LocalDateTime.now());
//         app.setVerificationCodeHash(null);
//         app.setCodeExpiresAt(null);

//         if (autoApprove) {
//             // Email is verified -> the account is created now and the user can log in right away.
//             if (userRepository.existsByEmail(app.getEmail())) {
//                 throw new DuplicateResourceException("An account with this email already exists");
//             }
//             Role role = roleRepository.findByName(UserRole.USER)
//                     .orElseThrow(() -> new IllegalStateException("USER role is missing from the database"));

//             User user = new User();
//             user.setName(app.getName());
//             user.setEmail(app.getEmail());
//             user.setPasswordHash(app.getPasswordHash());
//             user.setPhone(app.getPhone());
//             user.setBusinessName(app.getBusinessName());
//             user.setBusinessType(app.getBusinessType());
//             user.setRegistrationNo(app.getRegistrationNo());
//             user.setCountry(app.getCountry());
//             user.setCity(app.getCity());
//             user.setAddress(app.getAddress());
//             user.setEnabled(true);
//             user.getRoles().add(role);
//             User saved = userRepository.save(user);

//             app.setStatus(BusinessApplicationStatus.APPROVED);
//             app.setUserId(saved.getId());
//             app.setReviewedBy("auto");
//             app.setReviewedAt(LocalDateTime.now());
//             applicationRepository.save(app);
//             logEvent(app, "VERIFIED", "Email verified, account created automatically");
//         } else {
//             app.setStatus(BusinessApplicationStatus.PENDING);
//             applicationRepository.save(app);
//             logEvent(app, "VERIFIED", "Email verified, application is waiting for admin approval");
//         }
//     }

//     // ---------- helpers ----------

//     private CodeSentResponse issueCode(BusinessApplication app) {
//         String code = String.format("%06d", RANDOM.nextInt(1_000_000));
//         app.setVerificationCodeHash(passwordEncoder.encode(code));
//         app.setCodeSentAt(LocalDateTime.now());
//         app.setCodeExpiresAt(LocalDateTime.now().plusMinutes(codeTtlMinutes));
//         app.setCodeAttempts(0);
//         applicationRepository.save(app);

//         try {
//             notifications.sendVerificationCode(app, code);
//         } catch (BusinessException e) {
//             // Nothing was delivered: forget the code so the user can retry straight away.
//             app.setVerificationCodeHash(null);
//             app.setCodeExpiresAt(null);
//             app.setCodeSentAt(null);
//             applicationRepository.save(app);
//             logEvent(app, "CODE_SEND_FAILED", e.getMessage());
//             throw e;
//         }
//         logEvent(app, "CODE_SENT", "Verification code sent to " + app.getEmail());

//         return new CodeSentResponse(
//                 "Verification code sent",
//                 app.getEmail(),
//                 app.getPhone(),
//                 demoMode ? code : null
//         );
//     }

//     private void logEvent(BusinessApplication app, String event, String detail) {
//         verificationLogRepository.save(new VerificationLog(app.getId(), app.getEmail(), event, detail));
//     }

//     private BusinessApplication draftByToken(String token) {
//         BusinessApplication app = applicationRepository.findByDraftToken(token)
//                 .orElseThrow(() -> new ResourceNotFoundException(
//                         "Registration session not found. Please start again"));
//         if (app.getStatus() != BusinessApplicationStatus.DRAFT) {
//             throw new IllegalArgumentException("This application has already been submitted");
//         }
//         return app;
//     }

//     private void requireDocuments(BusinessApplication app) {
//         List<BusinessDocument> docs = documentRepository.findByApplicationId(app.getId());
//         boolean trade = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.TRADE_LICENSE);
//         boolean id = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.ID_PROOF);
//         if (!trade || !id) {
//             throw new IllegalArgumentException("Please upload the required documents first");
//         }
//     }

//     private void clearDocuments(BusinessApplication app) {
//         if (app.getId() == null) {
//             return;
//         }
//         List<BusinessDocument> old = documentRepository.findByApplicationId(app.getId());
//         if (!old.isEmpty()) {
//             documentRepository.deleteAll(old);
//             documentRepository.flush(); // delete before insert (unique app + type)
//             old.forEach(d -> storage.delete(d.getStoredPath()));
//         }
//     }

//     private void save(BusinessApplication app, BusinessDocumentType type, Checked c) {
//         BusinessDocument d = new BusinessDocument();
//         d.setApplicationId(app.getId());
//         d.setDocType(type);
//         d.setOriginalName(c.name);
//         d.setContentType(c.contentType);
//         d.setSizeBytes(c.bytes.length);
//         d.setStoredPath(storage.store(app.getId(), c.bytes, c.extension));
//         documentRepository.save(d);
//     }

//     private record Checked(byte[] bytes, String name, String contentType, String extension) {
//     }

//     private Checked check(MultipartFile file, String label) {
//         if (file.getSize() > MAX_FILE_BYTES) {
//             throw new IllegalArgumentException(label + " must be under 5 MB");
//         }
//         String original = cleanName(file.getOriginalFilename());
//         if (!original.toLowerCase(Locale.ROOT).matches(".*\\.(pdf|jpe?g|png)$")) {
//             throw new IllegalArgumentException(label + ": only PDF, JPG or PNG files are allowed");
//         }
//         byte[] bytes;
//         try {
//             bytes = file.getBytes();
//         } catch (IOException e) {
//             throw new IllegalArgumentException(label + " could not be read");
//         }
//         // Decide the real type from the file content, not from the name or the browser's header.
//         if (startsWith(bytes, '%', 'P', 'D', 'F')) {
//             return new Checked(bytes, original, "application/pdf", "pdf");
//         }
//         if (startsWith(bytes, 0xFF, 0xD8, 0xFF)) {
//             return new Checked(bytes, original, "image/jpeg", "jpg");
//         }
//         if (startsWith(bytes, 0x89, 'P', 'N', 'G')) {
//             return new Checked(bytes, original, "image/png", "png");
//         }
//         throw new IllegalArgumentException(label + ": the file is not a valid PDF, JPG or PNG");
//     }

//     private static boolean startsWith(byte[] b, int... sig) {
//         if (b.length < sig.length) {
//             return false;
//         }
//         for (int i = 0; i < sig.length; i++) {
//             if ((b[i] & 0xFF) != sig[i]) {
//                 return false;
//             }
//         }
//         return true;
//     }

//     private static String cleanName(String name) {
//         String n = name == null ? "file" : name;
//         n = n.replace('\\', '/');
//         n = n.substring(n.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "").trim();
//         if (n.isEmpty()) {
//             n = "file";
//         }
//         return n.length() > 200 ? n.substring(n.length() - 200) : n;
//     }

//     private static boolean isEmpty(MultipartFile f) {
//         return f == null || f.isEmpty();
//     }

//     private static String blankToNull(String s) {
//         return s == null || s.isBlank() ? null : s.trim();
//     }

//     private static String newToken() {
//         byte[] b = new byte[32];
//         RANDOM.nextBytes(b);
//         return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
//     }
// }





package com.laviab.backend.service.auth;

import com.laviab.backend.dto.request.BusinessStartRequest;
import com.laviab.backend.dto.response.BusinessStartResponse;
import com.laviab.backend.dto.response.CodeSentResponse;
import com.laviab.backend.entity.BusinessApplication;
import com.laviab.backend.entity.BusinessDocument;
import com.laviab.backend.entity.Role;
import com.laviab.backend.entity.User;
import com.laviab.backend.enums.BusinessApplicationStatus;
import com.laviab.backend.enums.BusinessDocumentType;
import com.laviab.backend.enums.UserRole;
import com.laviab.backend.exception.BusinessException;
import com.laviab.backend.exception.DuplicateResourceException;
import com.laviab.backend.exception.ResourceNotFoundException;
import com.laviab.backend.repository.BusinessApplicationRepository;
import com.laviab.backend.repository.BusinessDocumentRepository;
import com.laviab.backend.repository.RoleRepository;
import com.laviab.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.laviab.backend.service.notification.NotificationService;
import com.laviab.backend.service.storage.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Locale;

/**
 * Public business registration:
 * 1) start (details)  2) documents (+ code is sent)  3) verify code -> PENDING, admin reviews.
 */
@Service
public class BusinessRegistrationService {

    private static final Logger log = LoggerFactory.getLogger(BusinessRegistrationService.class);

    private static final long MAX_FILE_BYTES = 5L * 1024 * 1024;
    private static final int MAX_CODE_ATTEMPTS = 5;
    private static final long RESEND_COOLDOWN_SECONDS = 30;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BusinessApplicationRepository applicationRepository;
    private final BusinessDocumentRepository documentRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final boolean autoApprove;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService storage;
    private final NotificationService notifications;
    private final boolean demoMode;
    private final long codeTtlMinutes;

    public BusinessRegistrationService(
            BusinessApplicationRepository applicationRepository,
            BusinessDocumentRepository documentRepository,
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            FileStorageService storage,
            NotificationService notifications,
            @Value("${app.business.auto-approve:true}") boolean autoApprove,
            @Value("${app.verification.demo-mode:false}") boolean demoMode,
            @Value("${app.verification.code-ttl-minutes:10}") long codeTtlMinutes
    ) {
        this.applicationRepository = applicationRepository;
        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.autoApprove = autoApprove;
        this.passwordEncoder = passwordEncoder;
        this.storage = storage;
        this.notifications = notifications;
        this.demoMode = demoMode;
        this.codeTtlMinutes = codeTtlMinutes;
    }

    // ---------- Step 1: business details ----------

    @Transactional
    public BusinessStartResponse start(BusinessStartRequest req) {
        String email = req.getEmail().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        BusinessApplication app = applicationRepository.findByEmail(email).orElse(null);

        if (app != null) {
            switch (app.getStatus()) {
                case PENDING -> throw new DuplicateResourceException(
                        "An application with this email is already under review");
                case APPROVED -> throw new DuplicateResourceException(
                        "An account with this email already exists");
                default -> clearDocuments(app); // DRAFT or REJECTED: start again
            }
        } else {
            app = new BusinessApplication();
            app.setEmail(email);
        }

        app.setName(req.getName().trim());
        app.setPhone(req.getPhone().trim());
        app.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        app.setBusinessName(req.getBusinessName().trim());
        app.setBusinessType(blankToNull(req.getBusinessType()));
        app.setRegistrationNo(req.getRegistrationNo().trim());
        app.setCountry(req.getCountry().trim());
        app.setCity(req.getCity().trim());
        app.setAddress(req.getAddress().trim());
        app.setStatus(BusinessApplicationStatus.DRAFT);
        app.setDraftToken(newToken());
        app.setVerificationCodeHash(null);
        app.setCodeExpiresAt(null);
        app.setCodeSentAt(null);
        app.setCodeAttempts(0);
        app.setVerifiedAt(null);
        app.setRejectionReason(null);
        app.setReviewedBy(null);
        app.setReviewedAt(null);

        BusinessApplication saved = applicationRepository.save(app);
        return new BusinessStartResponse(saved.getDraftToken());
    }

    // ---------- Step 2: documents (then the code is sent) ----------

    // noRollbackFor: if the email cannot be sent, the uploaded documents stay saved and the user can press Resend.
    @Transactional(noRollbackFor = BusinessException.class)
    public CodeSentResponse uploadDocuments(
            String token,
            MultipartFile tradeLicense,
            MultipartFile businessRegistration,
            MultipartFile idProof
    ) {
        BusinessApplication app = draftByToken(token);

        if (isEmpty(tradeLicense)) {
            throw new IllegalArgumentException("Trade license is required");
        }
        if (isEmpty(idProof)) {
            throw new IllegalArgumentException("ID proof is required");
        }

        // Validate everything first, so nothing is saved if one file is bad.
        Checked trade = check(tradeLicense, "Trade license");
        Checked reg = isEmpty(businessRegistration) ? null : check(businessRegistration, "Business registration");
        Checked id = check(idProof, "ID proof");

        clearDocuments(app);
        save(app, BusinessDocumentType.TRADE_LICENSE, trade);
        if (reg != null) {
            save(app, BusinessDocumentType.BUSINESS_REGISTRATION, reg);
        }
        save(app, BusinessDocumentType.ID_PROOF, id);

        return issueCode(app);
    }

    // ---------- Resend ----------

    @Transactional(noRollbackFor = BusinessException.class)
    public CodeSentResponse resendCode(String token) {
        BusinessApplication app = draftByToken(token);
        requireDocuments(app);

        if (app.getCodeSentAt() != null) {
            long since = Duration.between(app.getCodeSentAt(), LocalDateTime.now()).getSeconds();
            if (since < RESEND_COOLDOWN_SECONDS) {
                throw new IllegalArgumentException(
                        "Please wait " + (RESEND_COOLDOWN_SECONDS - since) + " seconds before requesting a new code");
            }
        }
        return issueCode(app);
    }

    // ---------- Step 3: verify -> pending admin review ----------

    // noRollbackFor: a wrong code must still save the attempt counter.
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verify(String token, String code) {
        BusinessApplication app = draftByToken(token);
        requireDocuments(app);

        if (app.getVerificationCodeHash() == null || app.getCodeExpiresAt() == null) {
            throw new IllegalArgumentException("Please request a verification code first");
        }
        if (LocalDateTime.now().isAfter(app.getCodeExpiresAt())) {
            throw new IllegalArgumentException("This code has expired. Please request a new one");
        }
        if (app.getCodeAttempts() >= MAX_CODE_ATTEMPTS) {
            throw new IllegalArgumentException("Too many wrong attempts. Please request a new code");
        }

        if (!passwordEncoder.matches(code.trim(), app.getVerificationCodeHash())) {
            app.setCodeAttempts(app.getCodeAttempts() + 1);
            applicationRepository.save(app);
            logEvent(app, "WRONG_CODE", "Attempt " + app.getCodeAttempts() + " of " + MAX_CODE_ATTEMPTS);
            int left = MAX_CODE_ATTEMPTS - app.getCodeAttempts();
            throw new IllegalArgumentException(left > 0
                    ? "Incorrect code. " + left + (left == 1 ? " attempt" : " attempts") + " left"
                    : "Too many wrong attempts. Please request a new code");
        }

        app.setVerifiedAt(LocalDateTime.now());
        app.setVerificationCodeHash(null);
        app.setCodeExpiresAt(null);

        if (autoApprove) {
            // Email is verified -> the account is created now and the user can log in right away.
            if (userRepository.existsByEmail(app.getEmail())) {
                throw new DuplicateResourceException("An account with this email already exists");
            }
            Role role = roleRepository.findByName(UserRole.USER)
                    .orElseThrow(() -> new IllegalStateException("USER role is missing from the database"));

            User user = new User();
            user.setName(app.getName());
            user.setEmail(app.getEmail());
            user.setPasswordHash(app.getPasswordHash());
            user.setPhone(app.getPhone());
            user.setBusinessName(app.getBusinessName());
            user.setBusinessType(app.getBusinessType());
            user.setRegistrationNo(app.getRegistrationNo());
            user.setCountry(app.getCountry());
            user.setCity(app.getCity());
            user.setAddress(app.getAddress());
            user.setEnabled(true);
            user.getRoles().add(role);
            User saved = userRepository.save(user);

            app.setStatus(BusinessApplicationStatus.APPROVED);
            app.setUserId(saved.getId());
            app.setReviewedBy("auto");
            app.setReviewedAt(LocalDateTime.now());
            applicationRepository.save(app);
            logEvent(app, "VERIFIED", "Email verified, account created automatically");
        } else {
            app.setStatus(BusinessApplicationStatus.PENDING);
            applicationRepository.save(app);
            logEvent(app, "VERIFIED", "Email verified, application is waiting for admin approval");
        }
    }

    // ---------- helpers ----------

    private CodeSentResponse issueCode(BusinessApplication app) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        app.setVerificationCodeHash(passwordEncoder.encode(code));
        app.setCodeSentAt(LocalDateTime.now());
        app.setCodeExpiresAt(LocalDateTime.now().plusMinutes(codeTtlMinutes));
        app.setCodeAttempts(0);
        applicationRepository.save(app);

        try {
            notifications.sendVerificationCode(app, code);
        } catch (BusinessException e) {
            // Nothing was delivered: forget the code so the user can retry straight away.
            app.setVerificationCodeHash(null);
            app.setCodeExpiresAt(null);
            app.setCodeSentAt(null);
            applicationRepository.save(app);
            logEvent(app, "CODE_SEND_FAILED", e.getMessage());
            throw e;
        }
        logEvent(app, "CODE_SENT", "Verification code sent to " + app.getEmail());

        return new CodeSentResponse(
                "Verification code sent",
                app.getEmail(),
                app.getPhone(),
                demoMode ? code : null
        );
    }

    // Events are written to the server log only (no database table needed).
    private void logEvent(BusinessApplication app, String event, String detail) {
        log.info("[VERIFY] {} {} - {}", event, app.getEmail(), detail);
    }

    private BusinessApplication draftByToken(String token) {
        BusinessApplication app = applicationRepository.findByDraftToken(token)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Registration session not found. Please start again"));
        if (app.getStatus() != BusinessApplicationStatus.DRAFT) {
            throw new IllegalArgumentException("This application has already been submitted");
        }
        return app;
    }

    private void requireDocuments(BusinessApplication app) {
        List<BusinessDocument> docs = documentRepository.findByApplicationId(app.getId());
        boolean trade = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.TRADE_LICENSE);
        boolean id = docs.stream().anyMatch(d -> d.getDocType() == BusinessDocumentType.ID_PROOF);
        if (!trade || !id) {
            throw new IllegalArgumentException("Please upload the required documents first");
        }
    }

    private void clearDocuments(BusinessApplication app) {
        if (app.getId() == null) {
            return;
        }
        List<BusinessDocument> old = documentRepository.findByApplicationId(app.getId());
        if (!old.isEmpty()) {
            documentRepository.deleteAll(old);
            documentRepository.flush(); // delete before insert (unique app + type)
            old.forEach(d -> storage.delete(d.getStoredPath()));
        }
    }

    private void save(BusinessApplication app, BusinessDocumentType type, Checked c) {
        BusinessDocument d = new BusinessDocument();
        d.setApplicationId(app.getId());
        d.setDocType(type);
        d.setOriginalName(c.name);
        d.setContentType(c.contentType);
        d.setSizeBytes(c.bytes.length);
        d.setStoredPath(storage.store(app.getId(), c.bytes, c.extension));
        documentRepository.save(d);
    }

    private record Checked(byte[] bytes, String name, String contentType, String extension) {
    }

    private Checked check(MultipartFile file, String label) {
        if (file.getSize() > MAX_FILE_BYTES) {
            throw new IllegalArgumentException(label + " must be under 5 MB");
        }
        String original = cleanName(file.getOriginalFilename());
        if (!original.toLowerCase(Locale.ROOT).matches(".*\\.(pdf|jpe?g|png)$")) {
            throw new IllegalArgumentException(label + ": only PDF, JPG or PNG files are allowed");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new IllegalArgumentException(label + " could not be read");
        }
        // Decide the real type from the file content, not from the name or the browser's header.
        if (startsWith(bytes, '%', 'P', 'D', 'F')) {
            return new Checked(bytes, original, "application/pdf", "pdf");
        }
        if (startsWith(bytes, 0xFF, 0xD8, 0xFF)) {
            return new Checked(bytes, original, "image/jpeg", "jpg");
        }
        if (startsWith(bytes, 0x89, 'P', 'N', 'G')) {
            return new Checked(bytes, original, "image/png", "png");
        }
        throw new IllegalArgumentException(label + ": the file is not a valid PDF, JPG or PNG");
    }

    private static boolean startsWith(byte[] b, int... sig) {
        if (b.length < sig.length) {
            return false;
        }
        for (int i = 0; i < sig.length; i++) {
            if ((b[i] & 0xFF) != sig[i]) {
                return false;
            }
        }
        return true;
    }

    private static String cleanName(String name) {
        String n = name == null ? "file" : name;
        n = n.replace('\\', '/');
        n = n.substring(n.lastIndexOf('/') + 1).replaceAll("[\\p{Cntrl}]", "").trim();
        if (n.isEmpty()) {
            n = "file";
        }
        return n.length() > 200 ? n.substring(n.length() - 200) : n;
    }

    private static boolean isEmpty(MultipartFile f) {
        return f == null || f.isEmpty();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    private static String newToken() {
        byte[] b = new byte[32];
        RANDOM.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }
}