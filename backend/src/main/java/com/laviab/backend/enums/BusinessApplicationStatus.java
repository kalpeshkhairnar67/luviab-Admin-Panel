package com.laviab.backend.enums;

public enum BusinessApplicationStatus {
    DRAFT,      // details saved, documents / code verification not finished
    PENDING,    // code verified, waiting for admin review
    APPROVED,   // admin approved, user account created
    REJECTED    // admin rejected
}
