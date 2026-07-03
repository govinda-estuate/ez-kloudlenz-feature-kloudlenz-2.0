package com.lenz.kloud.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Configuration class for password encoding.
 * <p>
 * Provides a BCrypt password encoder bean for secure password hashing.
 * BCrypt is a one-way hashing algorithm that includes salt to protect against
 * rainbow table attacks.
 */
@Configuration
public class PasswordEncoderConfig {

    /**
     * Creates a BCrypt password encoder with default strength (10 rounds).
     *
     * @return PasswordEncoder instance for hashing and verifying passwords
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}
