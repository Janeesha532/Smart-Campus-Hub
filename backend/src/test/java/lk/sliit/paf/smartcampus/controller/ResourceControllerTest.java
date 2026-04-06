package lk.sliit.paf.smartcampus.controller;

import lk.sliit.paf.smartcampus.dto.ApiResponse;
import lk.sliit.paf.smartcampus.dto.ResourceDTOs;
import lk.sliit.paf.smartcampus.entity.Resource;
import lk.sliit.paf.smartcampus.service.ResourceService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Arrays;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ResourceController.class)
@AutoConfigureMockMvc(addFilters = false)
class ResourceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ResourceService resourceService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @WithMockUser(roles = "ADMIN")
    void createResource_ShouldReturnCreated() throws Exception {
        // Arrange
        ResourceDTOs.ResourceRequest request = new ResourceDTOs.ResourceRequest();
        request.setName("Test Room");
        request.setType(Resource.ResourceType.MEETING_ROOM);
        request.setCapacity(20);
        request.setLocation("Building B");

        ResourceDTOs.ResourceResponse response = new ResourceDTOs.ResourceResponse();
        response.setId(1L);
        response.setName("Test Room");

        when(resourceService.createResource(any())).thenReturn(response);

        // Act & Assert
        mockMvc.perform(post("/api/resources")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Test Room"));
    }

    @Test
    void getResources_ShouldReturnList() throws Exception {
        // Arrange
        ResourceDTOs.ResourceResponse resource = new ResourceDTOs.ResourceResponse();
        resource.setId(1L);
        resource.setName("Lecture Hall");

        when(resourceService.getAllResources(any(), any(), any(), any()))
                .thenReturn(Arrays.asList(resource));

        // Act & Assert
        mockMvc.perform(get("/api/resources"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Lecture Hall"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateResource_ShouldReturnUpdated() throws Exception {
        // Arrange
        ResourceDTOs.ResourceRequest request = new ResourceDTOs.ResourceRequest();
        request.setName("Updated Room");
        request.setType(Resource.ResourceType.LAB);
        request.setCapacity(50);
        request.setLocation("Building C");

        ResourceDTOs.ResourceResponse response = new ResourceDTOs.ResourceResponse();
        response.setId(1L);
        response.setName("Updated Room");

        when(resourceService.updateResource(any(), any())).thenReturn(response);

        // Act & Assert
        mockMvc.perform(put("/api/resources/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Updated Room"));
    }
}
