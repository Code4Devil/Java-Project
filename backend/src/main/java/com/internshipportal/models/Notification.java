package com.internshipportal.models;

import java.time.LocalDateTime;
import java.util.UUID;

public class Notification {
    private UUID id;
    private UUID userId;
    private String title;
    private String message;
    private boolean read;
    private LocalDateTime createdAt;

    // Constructors, Getters, and Setters
    public Notification(UUID userId, String title, String message) {
        this.id = UUID.randomUUID();
        this.userId = userId;
        this.title = title;
        this.message = message;
        this.read = false;
        this.createdAt = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public UUID getUserId() { return userId; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public boolean isRead() { return read; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setRead(boolean read) { this.read = read; }
}