package com.example.demo;

public class UserAccount {
    private String username;
    private String role; // "ADMIN" or "USER"

    public UserAccount(String username, String role) {
        this.username = username;
        this.role = role;
    }

    public String getUsername() { return username; }
    public String getRole() { return role; }
}