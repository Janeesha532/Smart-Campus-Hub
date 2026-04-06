package com.smartcampus.repository;

import com.smartcampus.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for Notification entity.
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    /**
     * Finds paginated notifications for a recipient, ordered by newest first.
     */
    Page<Notification> findByRecipientIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    /**
     * Finds all unread notifications for a recipient.
     */
    List<Notification> findByRecipientIdAndReadFalse(Long userId);

    /**
     * Counts unread notifications for a recipient.
     */
    long countByRecipientIdAndReadFalse(Long userId);

    /**
     * Marks all notifications as read for a recipient.
     */
    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.recipient.id = :userId AND n.read = false")
    void markAllAsRead(@Param("userId") Long userId);
}
