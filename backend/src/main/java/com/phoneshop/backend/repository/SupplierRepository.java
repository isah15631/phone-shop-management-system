package com.phoneshop.backend.repository;
import com.phoneshop.backend.model.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
public interface SupplierRepository extends JpaRepository<Supplier, String> {
}