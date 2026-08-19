package com.phoneshop.backend.repository;
import com.phoneshop.backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CustomerRepository extends JpaRepository<Customer, String> {
}