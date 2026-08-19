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
@Table(name = "sale_records")
public class SaleRecord {

    @Id
    @Column(name = "id", length = 36)
    private String id;

    private String invoiceNumber;
    private String customerId;
    private String customerName;
    private String customerPhone;

    @Column(length = 4000)
    private String itemsJson; // JSON array of CustomerSaleItem

    private String itemsSummary;

    private BigDecimal subtotal;
    private String discountType;
    private BigDecimal discountValue;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private BigDecimal costTotal;
    private BigDecimal profit;

    private String paymentMethod;
    private BigDecimal amountTendered;
    private BigDecimal changeGiven;

    private String status;
    private String cashierName;
    private String createdAt;

    @Column(length = 1000)
    private String notes;
}
