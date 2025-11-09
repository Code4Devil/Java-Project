package com.internshipportal.models;

import java.util.UUID;

public class User {
    private UUID id;
    private String email;
    private String password; // This would be hashed in a real application
    private Profile profile;

    // Constructors, Getters, and Setters
    public User(String email, String password) {
        this.id = UUID.randomUUID();
        this.email = email;
        this.password = password;
    }

    public UUID getId() { return id; }
    public String getEmail() { return email; }
    public Profile getProfile() { return profile; }
    public void setProfile(Profile profile) { this.profile = profile; }
}