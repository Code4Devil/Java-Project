package com.internshipportal.models;

import java.util.UUID;

public class Internship {
    private UUID id;
    private String title;
    private String description;
    private String company;
    private UUID facultyId;

    // Constructors, Getters, and Setters
    public Internship(String title, String description, String company, UUID facultyId) {
        this.id = UUID.randomUUID();
        this.title = title;
        this.description = description;
        this.company = company;
        this.facultyId = facultyId;
    }

    public UUID getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCompany() { return company; }
    public UUID getFacultyId() { return facultyId; }
}