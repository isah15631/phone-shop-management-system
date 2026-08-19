package com.phoneshop.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "stock_movements")
public class StockMovement {

    @Id
    @Column(name = "id", length = 36)
    private String id;

    private String productId;
    private String productName;
    private String sku;
    private String category;
    private String brand;

    private String type;            // IN | OUT | ADJUSTMENT
    private Integer quantityChange;
    private Integer quantityBefore;
    private Integer quantityAfter;

    private String reason;
    private String referenceId;
    private String performedBy;
    private String timestamp;

    @Column(length = 1000)
    private String notes;
}
