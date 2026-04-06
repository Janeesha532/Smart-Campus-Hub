package com.smartcampus.service;

import com.smartcampus.dto.UserProfileUpdateDTO;
import com.smartcampus.dto.UserResponseDTO;
import com.smartcampus.dto.UserRoleUpdateDTO;
import com.smartcampus.dto.UserStatusUpdateDTO;
import com.smartcampus.entity.User;
import org.springframework.data.domain.Page;

import java.util.List;

/**
 * Service interface for managing users.
 */
public interface UserService {

    /**
     * Finds or creates a user based on Google OAuth data.
     */
    User findOrCreateUser(String googleId, String email, String name, String picture);

    /**
     * Gets the current user's profile.
     */
    UserResponseDTO getCurrentUser(Long userId);

    /**
     * Gets all users with optional filtering by role and enabled status.
     */
    Page<UserResponseDTO> getAllUsers(String role, Boolean enabled, int page, int size);

    /**
     * Updates a user's role.
     */
    UserResponseDTO updateUserRole(Long userId, UserRoleUpdateDTO dto, Long adminId);

    /**
     * Updates a user's enabled status.
     */
    UserResponseDTO updateUserStatus(Long userId, UserStatusUpdateDTO dto, Long adminId);

    /**
     * Updates the current user's own profile.
     */
    UserResponseDTO updateOwnProfile(Long userId, UserProfileUpdateDTO dto);

    /**
     * Gets all technician users.
     */
    List<UserResponseDTO> getTechnicianUsers();

    /**
     * Soft deletes a user by setting enabled to false.
     */
    void deleteUser(Long userId, Long adminId);
}
