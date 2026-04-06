package lk.sliit.paf.smartcampus.service;

import lk.sliit.paf.smartcampus.dto.ResourceDTOs;
import lk.sliit.paf.smartcampus.entity.Resource;
import lk.sliit.paf.smartcampus.exception.ResourceNotFoundException;
import lk.sliit.paf.smartcampus.repository.ResourceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ResourceServiceTest {

    @Mock
    private ResourceRepository resourceRepository;

    @InjectMocks
    private ResourceService resourceService;

    private Resource testResource;
    private ResourceDTOs.ResourceRequest testRequest;

    @BeforeEach
    void setUp() {
        testResource = new Resource();
        testResource.setId(1L);
        testResource.setName("Lecture Hall A");
        testResource.setType(Resource.ResourceType.LECTURE_HALL);
        testResource.setCapacity(100);
        testResource.setLocation("Building A, Floor 1");
        testResource.setStatus(Resource.ResourceStatus.ACTIVE);

        testRequest = new ResourceDTOs.ResourceRequest();
        testRequest.setName("Lecture Hall A");
        testRequest.setType(Resource.ResourceType.LECTURE_HALL);
        testRequest.setCapacity(100);
        testRequest.setLocation("Building A, Floor 1");
        testRequest.setStatus(Resource.ResourceStatus.ACTIVE);
    }

    @Test
    void getAllResources_ShouldReturnList() {
        // Arrange
        when(resourceRepository.findByFilters(any(), any(), any(), any()))
                .thenReturn(Arrays.asList(testResource));

        // Act
        List<ResourceDTOs.ResourceResponse> result = resourceService.getAllResources(
                null, null, null, null);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("Lecture Hall A", result.get(0).getName());
        verify(resourceRepository, times(1)).findByFilters(any(), any(), any(), any());
    }

    @Test
    void getResourceById_WhenResourceExists_ShouldReturnResource() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));

        // Act
        ResourceDTOs.ResourceResponse result = resourceService.getResourceById(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Lecture Hall A", result.getName());
    }

    @Test
    void getResourceById_WhenResourceNotExists_ShouldThrowException() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.empty());

        // Act & Assert
        assertThrows(ResourceNotFoundException.class, () -> {
            resourceService.getResourceById(1L);
        });
    }

    @Test
    void createResource_ShouldSaveAndReturnResource() {
        // Arrange
        when(resourceRepository.save(any(Resource.class))).thenReturn(testResource);

        // Act
        ResourceDTOs.ResourceResponse result = resourceService.createResource(testRequest);

        // Assert
        assertNotNull(result);
        assertEquals("Lecture Hall A", result.getName());
        assertEquals("LECTURE_HALL", result.getType());
        verify(resourceRepository, times(1)).save(any(Resource.class));
    }

    @Test
    void updateResource_WhenResourceExists_ShouldUpdateAndReturn() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(resourceRepository.save(any(Resource.class))).thenReturn(testResource);

        testRequest.setName("Updated Name");

        // Act
        ResourceDTOs.ResourceResponse result = resourceService.updateResource(1L, testRequest);

        // Assert
        assertNotNull(result);
        verify(resourceRepository, times(1)).findById(1L);
        verify(resourceRepository, times(1)).save(any(Resource.class));
    }

    @Test
    void deleteResource_WhenResourceExists_ShouldDelete() {
        // Arrange
        when(resourceRepository.existsById(1L)).thenReturn(true);
        doNothing().when(resourceRepository).deleteById(1L);

        // Act
        resourceService.deleteResource(1L);

        // Assert
        verify(resourceRepository, times(1)).existsById(1L);
        verify(resourceRepository, times(1)).deleteById(1L);
    }

    @Test
    void updateStatus_ShouldToggleStatus() {
        // Arrange
        when(resourceRepository.findById(1L)).thenReturn(Optional.of(testResource));
        when(resourceRepository.save(any(Resource.class))).thenReturn(testResource);

        ResourceDTOs.ResourceStatusUpdate statusUpdate = new ResourceDTOs.ResourceStatusUpdate();
        statusUpdate.setStatus(Resource.ResourceStatus.OUT_OF_SERVICE);

        // Act
        ResourceDTOs.ResourceResponse result = resourceService.updateStatus(1L, statusUpdate);

        // Assert
        assertNotNull(result);
        verify(resourceRepository, times(1)).save(any(Resource.class));
    }
}
