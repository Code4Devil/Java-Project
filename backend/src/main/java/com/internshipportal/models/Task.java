package com.internshipportal.models;

import java.util.UUID;

public class Task {
    private UUID id;
    private UUID internshipId;
    private UUID studentId;
    private String description;
    private boolean completed;

    // Constructors, Getters, and Setters
    public Task(UUID internshipId, UUID studentId, String description) {
        this.id = UUID.randomUUID();
        this.internshipId = internshipId;
        this.studentId = studentId;
        this.description = description;
        this.completed = false;
    }

    public UUID getId() { return id; }
    public UUID getInternshipId() { return internshipId; }
    public UUID getStudentId() { return studentId; }
    public String getDescription() { return description; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}