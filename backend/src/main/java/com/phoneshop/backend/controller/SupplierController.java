package com.phoneshop.backend.controller;
import com.phoneshop.backend.model.Supplier;
import com.phoneshop.backend.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/suppliers")
@CrossOrigin(origins = "*")
public class SupplierController {
    @Autowired
    private SupplierRepository repository;
    
    @GetMapping
    public List<Supplier> getAll() {
        return repository.findAll();
    }
    
    @PostMapping
    public Supplier create(@RequestBody Supplier entity) {
        return repository.save(entity);
    }
    
    @PutMapping("/{id}")
    public Supplier update(@PathVariable String id, @RequestBody Supplier entity) {
        return repository.save(entity); // Simplified update
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}