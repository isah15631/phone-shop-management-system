package com.phoneshop.backend.controller;
import com.phoneshop.backend.model.Product;
import com.phoneshop.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*")
public class ProductController {
    @Autowired
    private ProductRepository repository;
    
    @GetMapping
    public List<Product> getAll() {
        return repository.findAll();
    }
    
    @PostMapping
    public Product create(@RequestBody Product entity) {
        return repository.save(entity);
    }
    
    @PutMapping("/{id}")
    public Product update(@PathVariable String id, @RequestBody Product entity) {
        return repository.save(entity);
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}