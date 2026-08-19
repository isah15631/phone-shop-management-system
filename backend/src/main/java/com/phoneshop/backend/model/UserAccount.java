package com.phoneshop.backend.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "useraccounts")
public class UserAccount {

    @Id @Column(name = "id", length = 36) private String id;
    private String username;
    private String passwordHash;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private String status;
    private String lastLogin;
    private String createdAt;
    
}