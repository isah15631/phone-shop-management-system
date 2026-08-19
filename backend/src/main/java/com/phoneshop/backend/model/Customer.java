package com.phoneshop.backend.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "customers")
public class Customer {

    @Id @Column(name = "id", length = 36) private String id;
    private String name;
    private String phone;
    private String email;
    private String address;
    private Boolean isWalkIn;
    private Boolean isDeactivated;
    private String createdAt;
    
}