package com.smartcampus.repository;

import com.smartcampus.entity.Resource;
import com.smartcampus.entity.ResourceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository for Resource entity.
 * Supports JPA specifications for dynamic filtering.
 */
@Repository
public interface ResourceRepository extends JpaRepository<Resource, Long>, JpaSpecificationExecutor<Resource> {

    /**
     * Find all resources with the specified status.
     * @param status the resource status to filter by
     * @return list of matching resources
     */
    List<Resource> findByStatus(ResourceStatus status);
}
