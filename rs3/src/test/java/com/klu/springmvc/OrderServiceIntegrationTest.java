package com.klu.springmvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.client.MenuServiceClient;
import com.klu.springmvc.dto.CreateOrderRequest;
import com.klu.springmvc.dto.MenuItemDto;
import com.klu.springmvc.dto.OrderItemRequest;
import com.klu.springmvc.dto.UpdateStatusRequest;
import com.klu.springmvc.model.OrderStatus;
import com.klu.springmvc.model.OrderType;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OrderServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private MenuServiceClient menuServiceClient;

    @Test
    @DisplayName("End-to-end Order Integration: Create -> Filter by OrderType -> Update Status -> Delete")
    void fullOrderLifecycleFlow() throws Exception {
        when(menuServiceClient.getMenuItemById(1L))
                .thenReturn(new MenuItemDto(1L, "Chicken Biryani", "Spiced basmati rice", new BigDecimal("12.99"), "AVAILABLE"));

        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 2)));
        req.setOrderType(OrderType.DINE_IN);
        req.setTableNumber(12);
        req.setKitchenNotes("Less oil");

        MvcResult createResult = mockMvc.perform(post("/api/orders")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalAmount").value(25.98))
                .andExpect(jsonPath("$.tableNumber").value(12))
                .andReturn();

        JsonNode created = objectMapper.readTree(createResult.getResponse().getContentAsString());
        Long orderId = created.get("orderId").asLong();
        assertThat(orderId).isPositive();

        mockMvc.perform(get("/api/orders").param("orderType", "DINE_IN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderType").value("DINE_IN"));

        mockMvc.perform(put("/api/orders/" + orderId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(OrderStatus.PREPARING))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PREPARING"));

        mockMvc.perform(delete("/api/orders/" + orderId)
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "ADMIN"))
                .andExpect(status().isNoContent());
    }
}
