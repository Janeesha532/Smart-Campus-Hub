package com.smartcampus.repository;

import com.smartcampus.entity.User;
import com.smartcampus.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository for User entity.
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Finds a user by their Google ID.
     */
    Optional<User> findByGoogleId(String googleId);

    /**
     * Finds a user by their email address.
     */
    Optional<User> findByEmail(String email);

    /**
     * Finds users by role with pagination.
     */
    Page<User> findByRole(UserRole role, Pageable pageable);

    /**
     * Finds users by role without pagination.
     */
    List<User> findByRole(UserRole role);

    /**
     * Finds users by role and enabled status with pagination.
     */
    Page<User> findByRoleAndEnabled(UserRole role, Boolean enabled, Pageable pageable);

    /**
     * Finds all disabled users with pagination.
     */
    Page<User> findByEnabledFalse(Pageable pageable);

    /**
     * Finds users by enabled status with pagination.
     */
    Page<User> findByEnabled(Boolean enabled, Pageable pageable);

    /**
     * Finds all enabled users with pagination.
     */
    Page<User> findByEnabledTrue(Pageable pageable);

    /**
     * Checks if a user exists with the given email.
     */
    boolean existsByEmail(String email);
}
