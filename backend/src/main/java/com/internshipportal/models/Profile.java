package com.internshipportal.models;

import java.util.UUID;

public class Profile {
    private UUID id;
    private UUID userId;
    private String fullName;
    private String role; // "student" or "faculty"

    // Constructors, Getters, and Setters
    public Profile(UUID userId, String fullName, String role) {
        this.id = UUID.randomUUID();
        this.userId = userId;
        this.fullName = fullName;
        this.role = role;
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getFullName() { return fullName; }
    public String getRole() { return role; }
}