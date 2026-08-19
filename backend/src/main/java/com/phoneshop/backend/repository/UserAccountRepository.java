package com.phoneshop.backend.repository;
import com.phoneshop.backend.model.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UserAccountRepository extends JpaRepository<UserAccount, String> {
}