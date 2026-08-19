package com.phoneshop.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "purchase_records")
public class PurchaseRecord {

    @Id
    @Column(name = "id", length = 36)
    private String id;

    private String referenceNumber;
    private String supplierId;
    private String supplierName;
    private String purchaseDate;

    @Column(length = 4000)
    private String itemsJson; // JSON array of PurchaseItem

    private BigDecimal totalAmount;
    private String status;

    @Column(length = 1000)
    private String notes;

    private String createdAt;
}
