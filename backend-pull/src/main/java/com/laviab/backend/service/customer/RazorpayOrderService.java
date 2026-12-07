
package com.laviab.backend.service.customer;

import com.laviab.backend.dto.request.CreateWalletOrderRequest;
import com.laviab.backend.dto.request.VerifyWalletPaymentRequest;
import com.laviab.backend.dto.response.RazorpayOrderResponse;
import com.laviab.backend.entity.WalletAccount;
import com.laviab.backend.entity.WalletTransaction;
import com.laviab.backend.repository.WalletAccountRepository;
import com.laviab.backend.repository.WalletTransactionRepository;

import com.razorpay.Order;
import com.razorpay.Payment;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.UUID;

@Service
public class RazorpayOrderService {

    private final String keyId;
    private final String keySecret;
    private final WalletAccountRepository walletAccountRepository;
    private final WalletTransactionRepository walletTransactionRepository;

    public RazorpayOrderService(
            @Value("${razorpay.key-id}") String keyId,
            @Value("${razorpay.key-secret}") String keySecret,
            WalletAccountRepository walletAccountRepository,
            WalletTransactionRepository walletTransactionRepository) {

        this.keyId = keyId;
        this.keySecret = keySecret;
        this.walletAccountRepository = walletAccountRepository;
        this.walletTransactionRepository = walletTransactionRepository;
    }

    // Create Razorpay order
    public RazorpayOrderResponse createOrder(
            CreateWalletOrderRequest request,
            Long userId) throws RazorpayException {

        if (request == null || request.amount() == null) {
            throw new IllegalArgumentException("Amount is required");
        }

        BigDecimal amount = request.amount();

        if (amount.compareTo(BigDecimal.ONE) < 0
                || amount.compareTo(new BigDecimal("100000")) > 0) {
            throw new IllegalArgumentException(
                    "Amount must be between INR 1 and INR 100000");
        }

        try {
            amount = amount.setScale(2, RoundingMode.UNNECESSARY);
        } catch (ArithmeticException ex) {
            throw new IllegalArgumentException(
                    "Amount can have at most 2 decimal places");
        }

        int amountInPaise = amount
                .multiply(new BigDecimal("100"))
                .intValueExact();

        RazorpayClient client = new RazorpayClient(keyId, keySecret);

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put(
                "receipt",
                "wal_" + UUID.randomUUID().toString().replace("-", ""));

        JSONObject notes = new JSONObject();
        notes.put("userId", userId.toString());
        notes.put("purpose", "LAVIAB_WALLET_ADD_MONEY");
        orderRequest.put("notes", notes);

        Order order = client.orders.create(orderRequest);

        return new RazorpayOrderResponse(
                order.get("id").toString(),
                amountInPaise,
                "INR",
                keyId);
    }

    // Verify Razorpay payment and credit the wallet
    @Transactional
    public void verifyAndCredit(
            VerifyWalletPaymentRequest request,
            Long authenticatedUserId) throws Exception {

        if (request == null
                || request.razorpayOrderId() == null
                || request.razorpayPaymentId() == null
                || request.razorpaySignature() == null
                || request.razorpayOrderId().isBlank()
                || request.razorpayPaymentId().isBlank()
                || request.razorpaySignature().isBlank()) {

            throw new IllegalArgumentException(
                    "Payment verification details are required");
        }

        // 1. Verify the checkout signature
        JSONObject signatureData = new JSONObject();
        signatureData.put(
                "razorpay_order_id", request.razorpayOrderId());
        signatureData.put(
                "razorpay_payment_id", request.razorpayPaymentId());
        signatureData.put(
                "razorpay_signature", request.razorpaySignature());

        if (!Utils.verifyPaymentSignature(signatureData, keySecret)) {
            throw new IllegalArgumentException(
                    "Invalid payment signature");
        }

        RazorpayClient client = new RazorpayClient(keyId, keySecret);

        // 2. Fetch the order from Razorpay
        Order order = client.orders.fetch(request.razorpayOrderId());

        JSONObject notes = order.get("notes");

        if (notes == null
                || !authenticatedUserId.toString().equals(
                        notes.optString("userId"))
                || !"LAVIAB_WALLET_ADD_MONEY".equals(
                        notes.optString("purpose"))) {

            throw new IllegalArgumentException(
                    "Order does not belong to this user");
        }

        // 3. Fetch the payment from Razorpay
        Payment payment = client.payments.fetch(
                request.razorpayPaymentId());

        if (!request.razorpayOrderId().equals(
                payment.get("order_id").toString())) {

            throw new IllegalArgumentException(
                    "Payment order mismatch");
        }

        if (!"INR".equals(payment.get("currency").toString())) {
            throw new IllegalArgumentException(
                    "Invalid payment currency");
        }

        String paymentStatus = payment.get("status").toString();
        if (!"captured".equalsIgnoreCase(paymentStatus)
                && !"authorized".equalsIgnoreCase(paymentStatus)) {

            throw new IllegalArgumentException(
                    "Payment has not been captured");
        }

        // 4. Verify amount matches the Razorpay order
        int paymentAmountPaise = Integer.parseInt(
                payment.get("amount").toString());

        int orderAmountPaise = Integer.parseInt(
                order.get("amount").toString());

        if (paymentAmountPaise != orderAmountPaise) {
            throw new IllegalArgumentException(
                    "Payment amount does not match the order");
        }

        // 5. Prevent crediting the same payment twice
        String paymentId = request.razorpayPaymentId();

        if (walletTransactionRepository.existsByReferenceId(paymentId)) {
            return;
        }

        // 6. Lock this user's wallet during the balance update
        WalletAccount wallet = walletAccountRepository
                .findByUserIdForUpdate(authenticatedUserId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Wallet account not found"));

        // Check again after acquiring the wallet lock
        if (walletTransactionRepository.existsByReferenceId(paymentId)) {
            return;
        }

        // 7. Convert paise to rupees
        BigDecimal amountInRupees = BigDecimal
                .valueOf(paymentAmountPaise)
                .divide(new BigDecimal("100"), 2, RoundingMode.UNNECESSARY);

        // 8. Update wallet balance
        wallet.setBalance(
                wallet.getBalance().add(amountInRupees));

        walletAccountRepository.save(wallet);

        // 9. Save transaction history
        WalletTransaction transaction = new WalletTransaction();
        transaction.setWallet(wallet);
        transaction.setTransactionType("CREDIT");
        transaction.setAmount(amountInRupees);
        transaction.setStatus("SUCCESS");
        transaction.setReferenceId(paymentId);
        transaction.setDescription(
                "Razorpay wallet top-up. Order: "
                        + request.razorpayOrderId());

        walletTransactionRepository.save(transaction);
    }
}
