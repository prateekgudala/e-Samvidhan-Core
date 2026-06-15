package com.example.demo;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {

    // A cryptographic key to sign our tokens. (Keep this secret!)
    private final Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
    // Token lives for exactly 1 Hour (3600000 milliseconds)
    private final long EXPIRATION_TIME = 3600000;

    public String generateToken(String username, String role) {
        return Jwts.builder()
                .setSubject(username)
                .claim("role", role) // We embed the role (USER/ADMIN) inside the token!
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRATION_TIME))
                .signWith(key)
                .compact();
    }
}