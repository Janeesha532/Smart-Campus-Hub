package com.smartcampus.controller;

import com.smartcampus.dto.UserResponseDTO;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserRole;
import com.smartcampus.security.JwtUtil;
import com.smartcampus.security.CustomUserDetails;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.UserService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Authentication Controller.
 * Handles login, logout, and current user endpoints.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    public AuthController(UserService userService, UserRepository userRepository, JwtUtil jwtUtil) {
        this.userService = userService;
        this.userRepository = userRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * GET /api/auth/login
     * Redirects to Google OAuth login URL.
     */
    @GetMapping("/login")
    public ResponseEntity<Void> login() {
        return ResponseEntity.status(HttpStatus.FOUND)
                .header(HttpHeaders.LOCATION, "/oauth2/authorization/google")
                .build();
    }

    /**
     * GET /api/auth/callback
     * This endpoint is handled automatically by Spring Security OAuth2
     * and OAuth2LoginSuccessHandler.
     * Documented here for API clarity.
     */
    @GetMapping("/callback")
    public String callback() {
        // This is handled by OAuth2LoginSuccessHandler
        // which redirects to frontend with JWT token
        return "This endpoint is handled by Spring Security OAuth2";
    }

    /**
     * GET /api/auth/dev-login
     * Local development helper to login as a specific role without Google OAuth.
     */
    @GetMapping("/dev-login")
    public ResponseEntity<Map<String, Object>> devLogin(
            @RequestParam(defaultValue = "USER") String role) {
        UserRole targetRole;
        try {
            targetRole = UserRole.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException ex) {
            targetRole = UserRole.USER;
        }

        String email = "dev-" + targetRole.name().toLowerCase() + "@smartcampus.local";
        String googleId = "dev-google-" + targetRole.name().toLowerCase();
        String name = "Dev " + targetRole.name();

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> userService.findOrCreateUser(googleId, email, name, null));

        user.setRole(targetRole);
        user.setEnabled(true);
        user.setLastLoginAt(LocalDateTime.now());
        User saved = userRepository.save(user);

        String token = jwtUtil.generateToken(saved);

        return ResponseEntity.ok(Map.of(
                "token", token,
                "userId", saved.getId(),
                "name", saved.getName(),
                "email", saved.getEmail(),
                "role", saved.getRole().name()
        ));
    }

    /**
     * GET /api/auth/me
     * Returns the current authenticated user's profile.
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('TECHNICIAN')")
    public ResponseEntity<UserResponseDTO> getCurrentUser() {
        Long userId = getCurrentUserId();
        UserResponseDTO user = userService.getCurrentUser(userId);
        return ResponseEntity.ok(user);
    }

    /**
     * POST /api/auth/logout
     * Logs out the current user.
     * Since JWT is stateless, logout is handled client-side by removing the token.
     */
    @PostMapping("/logout")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('TECHNICIAN')")
    public ResponseEntity<String> logout() {
        // TODO: Optionally maintain a token blacklist in Redis
        // For now, logout is handled client-side by removing token from localStorage
        return ResponseEntity.ok("Logged out successfully");
    }

    /**
     * Helper method to extract the authenticated user ID from SecurityContext.
     */
    private Long getCurrentUserId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof CustomUserDetails) {
            return ((CustomUserDetails) principal).getId();
        }
        throw new IllegalStateException("Unable to extract user ID from security context");
    }
}
