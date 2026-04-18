package com.smartcampus.service.impl;

import com.smartcampus.dto.UserProfileUpdateDTO;
import com.smartcampus.dto.UserResponseDTO;
import com.smartcampus.dto.UserRoleUpdateDTO;
import com.smartcampus.dto.UserStatusUpdateDTO;
import com.smartcampus.entity.User;
import com.smartcampus.entity.UserRole;
import com.smartcampus.exception.BadRequestException;
import com.smartcampus.exception.UserNotFoundException;
import com.smartcampus.repository.UserRepository;
import com.smartcampus.service.NotificationService;
import com.smartcampus.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Implementation of UserService.
 */
@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public UserServiceImpl(UserRepository userRepository, NotificationService notificationService) {
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Override
    public User findOrCreateUser(String googleId, String email, String name, String picture) {
        Optional<User> existingUser = userRepository.findByGoogleId(googleId);

        if (existingUser.isPresent()) {
            User user = existingUser.get();
            // Keep profile fields in sync with the latest Google account info.
            if (!Objects.equals(user.getEmail(), email)
                    || !Objects.equals(user.getName(), name)
                    || !Objects.equals(user.getProfilePicture(), picture)) {
                user.setEmail(email);
                user.setName(name);
                user.setProfilePicture(picture);
                userRepository.save(user);
            }
            return user;
        }

        // If the email already exists, link that record to this Google subject ID.
        Optional<User> existingByEmail = userRepository.findByEmail(email);
        if (existingByEmail.isPresent()) {
            User user = existingByEmail.get();
            user.setGoogleId(googleId);
            user.setName(name);
            user.setProfilePicture(picture);
            return userRepository.save(user);
        }

        // Create new user
        User newUser = User.builder()
                .googleId(googleId)
                .email(email)
                .name(name)
                .profilePicture(picture)
                .role(UserRole.USER)
                .enabled(true)
                .build();

        return userRepository.save(newUser);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));
        return mapToDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<UserResponseDTO> getAllUsers(String role, Boolean enabled, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<User> users;

        if (role != null && !role.isBlank() && enabled != null) {
            users = userRepository.findByRoleAndEnabled(UserRole.valueOf(role.toUpperCase()), enabled, pageable);
        } else if (role != null && !role.isBlank()) {
            users = userRepository.findByRole(UserRole.valueOf(role.toUpperCase()), pageable);
        } else if (enabled != null) {
            if (enabled) {
                users = userRepository.findByEnabledTrue(pageable);
            } else {
                users = userRepository.findByEnabledFalse(pageable);
            }
        } else {
            users = userRepository.findAll(pageable);
        }

        return users.map(this::mapToDTO);
    }

    @Override
    public UserResponseDTO updateUserRole(Long userId, UserRoleUpdateDTO dto, Long adminId) {
        // Prevent admin from changing own role
        if (userId.equals(adminId)) {
            throw new BadRequestException("You cannot change your own role");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        UserRole newRole;
        try {
            newRole = UserRole.valueOf(dto.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid role: " + dto.getRole());
        }

        user.setRole(newRole);
        User updated = userRepository.save(user);
        notificationService.notifyOnUserRoleChanged(updated);
        return mapToDTO(updated);
    }

    @Override
    public UserResponseDTO updateUserStatus(Long userId, UserStatusUpdateDTO dto, Long adminId) {
        // Prevent admin from disabling themselves
        if (userId.equals(adminId) && !dto.getEnabled()) {
            throw new BadRequestException("You cannot disable your own account");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        user.setEnabled(dto.getEnabled());
        User updated = userRepository.save(user);
        notificationService.notifyOnUserEnabledChanged(updated);
        return mapToDTO(updated);
    }

    @Override
    public UserResponseDTO updateOwnProfile(Long userId, UserProfileUpdateDTO dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        user.setName(dto.getName());
        User updated = userRepository.save(user);
        notificationService.notifyOnProfileUpdated(updated);
        return mapToDTO(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponseDTO> getTechnicianUsers() {
        return userRepository.findByRole(UserRole.TECHNICIAN)
                .stream()
                .filter(User::getEnabled)
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public void deleteUser(Long userId, Long adminId) {
        // Prevent admin from deleting themselves
        if (userId.equals(adminId)) {
            throw new BadRequestException("You cannot delete your own account");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        // Soft delete by disabling
        user.setEnabled(false);
        userRepository.save(user);
        notificationService.notifyOnUserSoftDeleted(user);
    }

    /**
     * Maps a User entity to its DTO representation.
     */
    private UserResponseDTO mapToDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .googleId(user.getGoogleId())
                .email(user.getEmail())
                .name(user.getName())
                .profilePicture(user.getProfilePicture())
                .role(user.getRole().name())
                .enabled(user.getEnabled())
                .createdAt(user.getCreatedAt())
                .lastLoginAt(user.getLastLoginAt())
                .build();
    }
}
