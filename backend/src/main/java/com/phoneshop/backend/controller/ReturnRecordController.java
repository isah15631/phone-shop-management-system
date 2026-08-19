package com.phoneshop.backend.controller;

import com.phoneshop.backend.model.ReturnRecord;
import com.phoneshop.backend.repository.ReturnRecordRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/returns")
@CrossOrigin(origins = "*")
public class ReturnRecordController {

    @Autowired
    private ReturnRecordRepository repository;

    @GetMapping
    public List<ReturnRecord> getAll() {
        return repository.findAll();
    }

    @PostMapping
    public ReturnRecord create(@RequestBody ReturnRecord record) {
        return repository.save(record);
    }

    @PutMapping("/{id}")
    public ReturnRecord update(@PathVariable String id, @RequestBody ReturnRecord record) {
        record.setId(id);
        return repository.save(record);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        repository.deleteById(id);
    }
}
