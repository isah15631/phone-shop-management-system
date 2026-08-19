package com.phoneshop.backend.controller;

import com.phoneshop.backend.model.StockMovement;
import com.phoneshop.backend.repository.StockMovementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/stock-movements")
@CrossOrigin(origins = "*")
public class StockMovementController {

    @Autowired
    private StockMovementRepository repository;

    @GetMapping
    public List<StockMovement> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public StockMovement create(@RequestBody StockMovement movement) {
        return repository.save(movement);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}
