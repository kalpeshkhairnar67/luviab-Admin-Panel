
package com.laviab.backend.controller.customer;

import com.laviab.backend.dto.request.CreateWalletOrderRequest;
import com.laviab.backend.dto.request.VerifyWalletPaymentRequest;
import com.laviab.backend.dto.response.RazorpayOrderResponse;
import com.laviab.backend.dto.response.WalletBalanceResponse;
import com.laviab.backend.dto.response.WalletTransactionResponse;
import com.laviab.backend.entity.User;
import com.laviab.backend.repository.UserRepository;
import com.laviab.backend.service.customer.RazorpayOrderService;
import com.laviab.backend.service.customer.WalletService;
import com.razorpay.RazorpayException;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/customer/wallet")
public class WalletController {

        private final WalletService walletService;
        private final UserRepository userRepository;
        private final RazorpayOrderService razorpayOrderService;

        public WalletController(
                        WalletService walletService,
                        UserRepository userRepository,
                        RazorpayOrderService razorpayOrderService) {

                this.walletService = walletService;
                this.userRepository = userRepository;
                this.razorpayOrderService = razorpayOrderService;
        }

        // Get authenticated user ID
        private Long getAuthenticatedUserId(Authentication authentication) {

                if (authentication == null || !authentication.isAuthenticated()) {
                        throw new IllegalStateException("User is not authenticated");
                }

                String email = authentication.getName();

                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new IllegalStateException(
                                                "Authenticated user not found"));

                return user.getId();
        }

        // Get wallet balance
        @GetMapping
        public ResponseEntity<WalletBalanceResponse> getBalance(
                        Authentication authentication) {

                Long userId = getAuthenticatedUserId(authentication);

                return ResponseEntity.ok(walletService.getBalance(userId));
        }

        // Get wallet transactions
        @GetMapping("/transactions")
        public ResponseEntity<Page<WalletTransactionResponse>> getTransactions(
                        Authentication authentication,
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size) {

                Long userId = getAuthenticatedUserId(authentication);

                return ResponseEntity.ok(
                                walletService.getTransactions(userId, page, size));
        }

        // Create Razorpay order
        @PostMapping("/create-order")
        public ResponseEntity<?> createOrder(
                        @RequestBody CreateWalletOrderRequest request,
                        Authentication authentication) {

                try {
                        Long userId = getAuthenticatedUserId(authentication);

                        RazorpayOrderResponse response = razorpayOrderService.createOrder(request, userId);

                        return ResponseEntity.ok(response);

                } catch (IllegalArgumentException ex) {
                        return ResponseEntity.badRequest()
                                        .body(Map.of("message", ex.getMessage()));

                } catch (RazorpayException ex) {
                        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                                        .body(Map.of("message", "Unable to create Razorpay order"));
                }
        }

        // Verify Razorpay payment and credit wallet
        @PostMapping("/verify-payment")
        public ResponseEntity<?> verifyPayment(
                        @RequestBody VerifyWalletPaymentRequest request,
                        Authentication authentication) {

                try {
                        Long userId = getAuthenticatedUserId(authentication);

                        razorpayOrderService.verifyAndCredit(request, userId);

                        return ResponseEntity.ok(
                                        Map.of("message", "Payment verified successfully"));

                } catch (IllegalArgumentException ex) {
                        return ResponseEntity.badRequest()
                                        .body(Map.of("message", ex.getMessage()));

                } catch (IllegalStateException ex) {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                        .body(Map.of("message", ex.getMessage()));

                } catch (Exception ex) {
                        ex.printStackTrace();

                        return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                                        .body(Map.of(
                                                        "message",
                                                        "Unable to verify payment at this time"));
                }
        }
}
