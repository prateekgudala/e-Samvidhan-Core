package com.example.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil; // The Token Generator!

    @GetMapping("/ping")
    public String ping() {
        return "Gateway is Open!";
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        System.out.println("🔐 Auth Gateway hit by: " + username);

        Optional<UserAccount> userOpt = userRepository.findByUsername(username);

        if (userOpt.isPresent()) {
            UserAccount user = userOpt.get();
            
            // 1. Check Password
            if (user.getPasswordHash().equals(password)) {
                
                // 2. Generate the VIP Pass (JWT)
                String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
                
                System.out.println("✅ Password Match! Issuing JWT Token for " + username);
                
                // 3. RETURN SUCCESS! (This was the missing piece!)
                return ResponseEntity.ok(Map.of(
                        "message", "Authentication Successful",
                        "token", token,
                        "role", user.getRole()
                ));
            } else {
                System.out.println("❌ Password Mismatch!");
            }
        } else {
            System.out.println("❌ User not found in DB!");
        }
        
        // 4. Only kick them out if the code above fails
        return ResponseEntity.status(401).body(Map.of("error", "Invalid credentials"));
    }
}