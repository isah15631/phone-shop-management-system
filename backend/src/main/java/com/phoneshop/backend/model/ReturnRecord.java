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
@Table(name = "return_records")
public class ReturnRecord {

    @Id
    @Column(name = "id", length = 36)
    private String id;

    private String returnNumber;
    private String saleId;
    private String invoiceNumber;
    private String customerId;
    private String customerName;

    @Column(length = 4000)
    private String itemsJson; // JSON array of ReturnItem

    private String itemsSummary;
    private BigDecimal totalRefundAmount;
    private String refundMethod;
    private String reason;
    private String processedBy;
    private String createdAt;

    @Column(length = 1000)
    private String notes;
}
