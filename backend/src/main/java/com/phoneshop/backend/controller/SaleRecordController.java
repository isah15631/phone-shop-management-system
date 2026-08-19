package com.phoneshop.backend.controller;

import com.phoneshop.backend.model.SaleRecord;
import com.phoneshop.backend.repository.SaleRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sales")
@CrossOrigin(origins = "*")
public class SaleRecordController {

    @Autowired
    private SaleRecordRepository repository;

    @GetMapping
    public List<SaleRecord> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public SaleRecord create(@RequestBody SaleRecord record) {
        return repository.save(record);
    }

    @PutMapping("/{id}")
    public SaleRecord update(@PathVariable String id, @RequestBody SaleRecord record) {
        record.setId(id);
        return repository.save(record);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}
