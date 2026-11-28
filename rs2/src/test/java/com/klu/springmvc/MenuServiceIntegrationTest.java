package com.klu.springmvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.dto.AvailabilityUpdateRequest;
import com.klu.springmvc.dto.MenuItemRequest;
import com.klu.springmvc.model.AvailabilityStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class MenuServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("End-to-end Menu CRUD Integration against JPA database")
    void fullMenuCrudFlow() throws Exception {
        MenuItemRequest req = new MenuItemRequest("Gold Leaf Tiramisu", "Classic mascarpone dessert with espresso", new BigDecimal("15.50"), AvailabilityStatus.AVAILABLE);

        MvcResult createResult = mockMvc.perform(post("/api/menu")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Gold Leaf Tiramisu"))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long itemId = created.get("itemId").asLong();
        assertThat(itemId).isPositive();

        mockMvc.perform(patch("/api/menu/" + itemId + "/availability")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AvailabilityUpdateRequest(AvailabilityStatus.UNAVAILABLE))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availabilityStatus").value("UNAVAILABLE"));

        mockMvc.perform(delete("/api/menu/" + itemId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/menu/" + itemId))
                .andExpect(status().isNotFound());
    }
}
