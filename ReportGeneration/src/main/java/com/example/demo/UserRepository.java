package com.example.demo;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<UserAccount, Long> {
    // Spring Boot is so smart, it automatically writes the SQL query for this just by reading the method name!
    Optional<UserAccount> findByUsername(String username);
}