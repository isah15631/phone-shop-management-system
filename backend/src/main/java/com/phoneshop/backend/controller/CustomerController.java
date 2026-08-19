package com.phoneshop.backend.controller;
import com.phoneshop.backend.model.Customer;
import com.phoneshop.backend.repository.CustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "*")
public class CustomerController {
    @Autowired
    private CustomerRepository repository;
    
    @GetMapping
    public List<Customer> getAll() {
        return repository.findAll();
    }
    
    @PostMapping
    public Customer create(@RequestBody Customer entity) {
        return repository.save(entity);
    }
    
    @PutMapping("/{id}")
    public Customer update(@PathVariable String id, @RequestBody Customer entity) {
        return repository.save(entity); // Simplified update
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}