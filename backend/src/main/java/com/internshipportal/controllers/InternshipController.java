package com.internshipportal.controllers;

import com.internshipportal.models.Internship;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/internships")
public class InternshipController {

    private final List<Internship> internships = new ArrayList<>();

    @PostMapping
    public Internship createInternship(@RequestBody Internship internship) {
        internships.add(internship);
        return internship;
    }

    @GetMapping
    public List<Internship> getInternships(@RequestParam(required = false) UUID facultyId) {
        if (facultyId != null) {
            return internships.stream()
                    .filter(internship -> facultyId.equals(internship.getFacultyId()))
                    .collect(Collectors.toList());
        }
        return internships;
    }

    @GetMapping("/{id}")
    public Internship getInternshipById(@PathVariable UUID id) {
        return internships.stream()
                .filter(internship -> id.equals(internship.getId()))
                .findFirst()
                .orElse(null);
    }
}