package com.internshipportal.controllers;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/signup")
    public String signUp(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        // In a real application, this is where you would create a new user
        // and save it to the database.
        System.out.println("Simulating user signup for email: " + email);
        return "{\"message\": \"User created successfully\", \"userId\": \"" + java.util.UUID.randomUUID().toString() + "\"}";
    }

    @PostMapping("/login")
    public String login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");
        // In a real application, you would validate the user's credentials
        // and return a JWT token.
        System.out.println("Simulating user login for email: " + email);
        return "{\"message\": \"Login successful\", \"token\": \"fake-jwt-for-" + email + "\"}";
    }
}