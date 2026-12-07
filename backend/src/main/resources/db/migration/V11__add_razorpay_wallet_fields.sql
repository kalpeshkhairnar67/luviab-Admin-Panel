
ALTER TABLE wallet_transactions
    ADD COLUMN razorpay_order_id VARCHAR(100) NULL,
    ADD COLUMN razorpay_payment_id VARCHAR(100) NULL;

CREATE UNIQUE INDEX uk_wallet_razorpay_order
    ON wallet_transactions (razorpay_order_id);

CREATE UNIQUE INDEX uk_wallet_razorpay_payment
    ON wallet_transactions (razorpay_payment_id);
