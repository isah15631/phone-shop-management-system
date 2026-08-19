package com.phoneshop.backend.controller;

import com.phoneshop.backend.model.PurchaseRecord;
import com.phoneshop.backend.repository.PurchaseRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/purchases")
@CrossOrigin(origins = "*")
public class PurchaseRecordController {

    @Autowired
    private PurchaseRecordRepository repository;

    @GetMapping
    public List<PurchaseRecord> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public PurchaseRecord create(@RequestBody PurchaseRecord record) {
        return repository.save(record);
    }

    @PutMapping("/{id}")
    public PurchaseRecord update(@PathVariable String id, @RequestBody PurchaseRecord record) {
        record.setId(id);
        return repository.save(record);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}
