package com.internshipportal.controllers;

import com.internshipportal.models.Notification;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final List<Notification> notifications = new ArrayList<>();

    @GetMapping
    public List<Notification> getNotifications(@RequestParam UUID userId) {
        return notifications.stream()
                .filter(notification -> userId.equals(notification.getUserId()))
                .collect(Collectors.toList());
    }

    @PostMapping("/{id}/read")
    public void markAsRead(@PathVariable UUID id) {
        notifications.stream()
                .filter(notification -> id.equals(notification.getId()))
                .findFirst()
                .ifPresent(notification -> notification.setRead(true));
    }

    @PostMapping("/read-all")
    public void markAllAsRead(@RequestParam UUID userId) {
        notifications.stream()
                .filter(notification -> userId.equals(notification.getUserId()))
                .forEach(notification -> notification.setRead(true));
    }
}