package com.phoneshop.backend.repository;
import com.phoneshop.backend.model.ShopSettings;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ShopSettingsRepository extends JpaRepository<ShopSettings, Long> {
}