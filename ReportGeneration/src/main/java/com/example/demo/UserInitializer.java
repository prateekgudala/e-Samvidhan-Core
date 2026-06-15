package com.example.demo;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UserInitializer {

    @Bean
    public CommandLineRunner initUsers(UserRepository userRepository) {
        return args -> {
            // 1. NUKE the old, potentially corrupted data
            userRepository.deleteAll();
            System.out.println("🧹 Vault cleared of old data.");
            
            // 2. Inject fresh Admin
            UserAccount admin = new UserAccount();
            admin.setUsername("admin");
            admin.setPasswordHash("admin123");
            admin.setRole("ADMIN");
            userRepository.save(admin);
            
            // 3. Inject fresh Prateek
            UserAccount user = new UserAccount();
            user.setUsername("prateek");
            user.setPasswordHash("user123");
            user.setRole("USER");
            userRepository.save(user);
            
            System.out.println("🔥 SUCCESS: Fresh Admin and User securely injected! 🔥");
        };
    }
}