package com.phoneshop.backend.controller;
import com.phoneshop.backend.model.UserAccount;
import com.phoneshop.backend.repository.UserAccountRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/useraccounts")
@CrossOrigin(origins = "*")
public class UserAccountController {
    @Autowired
    private UserAccountRepository repository;
    
    @GetMapping
    public List<UserAccount> getAll() {
        return repository.findAll();
    }
    
    @PostMapping
    public UserAccount create(@RequestBody UserAccount entity) {
        return repository.save(entity);
    }
    
    @PutMapping("/{id}")
    public UserAccount update(@PathVariable String id, @RequestBody UserAccount entity) {
        return repository.save(entity); // Simplified update
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}