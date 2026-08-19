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
@Table(name = "products")
public class Product {

    @Id
    @Column(name = "id", length = 36)
    private String id;

    private String name;
    private String brand;
    private String model;
    private String category;
    
    @Column(unique = true)
    private String sku;
    
    private BigDecimal costPrice;
    private BigDecimal sellingPrice;
    private Integer currentQuantity;
    private Integer minStockLevel;
    
    @Column(length = 1000)
    private String description;
    
    private Boolean isDeactivated = false;
    
    // Phone specific fields
    private String imei;
    private String storageCapacity;
    private String ram;
    private String colour;
    private String networkType;
}
