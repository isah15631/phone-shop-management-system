package com.phoneshop.backend.repository;

import com.phoneshop.backend.model.SaleRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SaleRecordRepository extends JpaRepository<SaleRecord, String> {
}
