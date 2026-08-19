package com.phoneshop.backend.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "shopsettingss")
public class ShopSettings {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String shopName;
    private String shopAddress;
    private String phoneNumber;
    private String email;
    private String receiptHeaderInfo;
    private String receiptFooterInfo;
    private String taxRegistrationNumber;
    private String currencySymbol;
    private String currencyCode;
    private Integer defaultLowStockThreshold;
    private Boolean enableLowStockAlerts;
    
}