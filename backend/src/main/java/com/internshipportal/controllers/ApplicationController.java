package com.internshipportal.controllers;

import com.internshipportal.models.Application;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final List<Application> applications = new ArrayList<>();

    @PostMapping
    public Application submitApplication(@RequestBody Application application) {
        applications.add(application);
        return application;
    }

    @GetMapping
    public List<Application> getApplications(@RequestParam(required = false) UUID studentId) {
        if (studentId != null) {
            return applications.stream()
                    .filter(app -> studentId.equals(app.getStudentId()))
                    .collect(Collectors.toList());
        }
        return applications;
    }

    @PutMapping("/{id}")
    public Application updateApplicationStatus(@PathVariable UUID id, @RequestBody String status) {
        applications.stream()
                .filter(app -> id.equals(app.getId()))
                .findFirst()
                .ifPresent(app -> app.setStatus(status));
        return applications.stream()
                .filter(app -> id.equals(app.getId()))
                .findFirst()
                .orElse(null);
    }
}