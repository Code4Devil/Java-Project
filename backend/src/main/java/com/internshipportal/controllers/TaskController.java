package com.internshipportal.controllers;

import com.internshipportal.models.Task;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final List<Task> tasks = new ArrayList<>();

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        tasks.add(task);
        return task;
    }

    @GetMapping
    public List<Task> getTasks(@RequestParam(required = false) UUID studentId) {
        if (studentId != null) {
            return tasks.stream()
                    .filter(task -> studentId.equals(task.getStudentId()))
                    .collect(Collectors.toList());
        }
        return tasks;
    }

    @PutMapping("/{id}/complete")
    public Task completeTask(@PathVariable UUID id) {
        tasks.stream()
                .filter(task -> id.equals(task.getId()))
                .findFirst()
                .ifPresent(task -> task.setCompleted(true));
        return tasks.stream()
                .filter(task -> id.equals(task.getId()))
                .findFirst()
                .orElse(null);
    }
}