package com.phoneshop.backend.controller;
import com.phoneshop.backend.model.ShopSettings;
import com.phoneshop.backend.repository.ShopSettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/shopsettingss")
@CrossOrigin(origins = "*")
public class ShopSettingsController {
    @Autowired
    private ShopSettingsRepository repository;
    
    @GetMapping
    public List<ShopSettings> getAll() {
        return repository.findAll();
    }
    
    @PostMapping
    public ShopSettings create(@RequestBody ShopSettings entity) {
        return repository.save(entity);
    }
    
    @PutMapping("/{id}")
    public ShopSettings update(@PathVariable Long id, @RequestBody ShopSettings entity) {
        return repository.save(entity); // Simplified update
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repository.deleteById(id);
    }
}