package com.smartcampus.controller;

import com.smartcampus.dto.UserProfileUpdateDTO;
import com.smartcampus.dto.UserResponseDTO;
import com.smartcampus.dto.UserRoleUpdateDTO;
import com.smartcampus.dto.UserStatusUpdateDTO;
import com.smartcampus.security.CustomUserDetails;
import com.smartcampus.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * User Controller.
 * Manages users and user profiles.
 */
@RestController
@RequestMapping("/api")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /**
     * GET /api/users/me
     * Returns the current user's profile.
     */
    @GetMapping("/users/me")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('TECHNICIAN')")
    public ResponseEntity<UserResponseDTO> getCurrentUser() {
        Long userId = getCurrentUserId();
        UserResponseDTO user = userService.getCurrentUser(userId);
        return ResponseEntity.ok(user);
    }

    /**
     * PUT /api/users/me
     * Updates the current user's own profile.
     */
    @PutMapping("/users/me")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN') or hasRole('TECHNICIAN')")
    public ResponseEntity<UserResponseDTO> updateOwnProfile(@Valid @RequestBody UserProfileUpdateDTO dto) {
        Long userId = getCurrentUserId();
        UserResponseDTO updated = userService.updateOwnProfile(userId, dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * GET /api/admin/users
     * Returns all users with optional filtering (admin only).
     */
    @GetMapping("/admin/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<UserResponseDTO>> getAllUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean enabled,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<UserResponseDTO> users = userService.getAllUsers(role, enabled, page, size);
        return ResponseEntity.ok(users);
    }

    /**
     * GET /api/admin/users/technicians
     * Returns all technician users (admin only).
     */
    @GetMapping("/admin/users/technicians")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponseDTO>> getTechnicianUsers() {
        List<UserResponseDTO> technicians = userService.getTechnicianUsers();
        return ResponseEntity.ok(technicians);
    }

    /**
     * PATCH /api/admin/users/{id}/role
     * Updates a user's role (admin only).
     */
    @PatchMapping("/admin/users/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDTO> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UserRoleUpdateDTO dto) {
        Long adminId = getCurrentUserId();
        UserResponseDTO updated = userService.updateUserRole(id, dto, adminId);
        return ResponseEntity.ok(updated);
    }

    /**
     * PATCH /api/admin/users/{id}/status
     * Updates a user's enabled status (admin only).
     */
    @PatchMapping("/admin/users/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UserResponseDTO> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UserStatusUpdateDTO dto) {
        Long adminId = getCurrentUserId();
        UserResponseDTO updated = userService.updateUserStatus(id, dto, adminId);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /api/admin/users/{id}
     * Soft deletes a user by disabling them (admin only).
     */
    @DeleteMapping("/admin/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        Long adminId = getCurrentUserId();
        userService.deleteUser(id, adminId);
        return ResponseEntity.noContent().build();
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
