package com.internshipportal.models;

import java.util.UUID;

public class Application {
    private UUID id;
    private UUID internshipId;
    private UUID studentId;
    private String status; // e.g., "pending", "approved", "rejected"

    // Constructors, Getters, and Setters
    public Application(UUID internshipId, UUID studentId) {
        this.id = UUID.randomUUID();
        this.internshipId = internshipId;
        this.studentId = studentId;
        this.status = "pending";
    }

    public UUID getId() { return id; }
    public UUID getInternshipId() { return internshipId; }
    public UUID getStudentId() { return studentId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}