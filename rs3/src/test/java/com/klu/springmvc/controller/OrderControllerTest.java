package com.klu.springmvc.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.dto.*;
import com.klu.springmvc.exception.GlobalExceptionHandler;
import com.klu.springmvc.exception.ItemUnavailableException;
import com.klu.springmvc.exception.ServiceUnavailableException;
import com.klu.springmvc.exception.UnauthorizedOrderAccessException;
import com.klu.springmvc.model.OrderStatus;
import com.klu.springmvc.model.OrderType;
import com.klu.springmvc.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class OrderControllerTest {

    private MockMvc mockMvc;

    @Mock
    private OrderService orderService;

    @InjectMocks
    private OrderController orderController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(orderController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("POST /api/orders returns 201 Created with OrderType, TableNumber, KitchenNotes")
    void createOrder_Returns201() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 2)));
        req.setOrderType(OrderType.DINE_IN);
        req.setTableNumber(7);
        req.setKitchenNotes("Extra spicy");

        OrderResponse res = new OrderResponse(10L, 1L, new BigDecimal("25.98"), OrderStatus.PLACED,
                OrderType.DINE_IN, 7, "Extra spicy", LocalDateTime.now(), List.of());

        when(orderService.createOrder(any(CreateOrderRequest.class), eq(1L), eq("CUSTOMER"))).thenReturn(res);

        mockMvc.perform(post("/api/orders")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderId").value(10L))
                .andExpect(jsonPath("$.orderType").value("DINE_IN"))
                .andExpect(jsonPath("$.tableNumber").value(7))
                .andExpect(jsonPath("$.kitchenNotes").value("Extra spicy"));
    }

    @Test
    @DisplayName("POST /api/orders validates tableNumber range and returns 400 Bad Request")
    void createOrder_InvalidTableNumber_Returns400() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 1)));
        req.setTableNumber(999);

        mockMvc.perform(post("/api/orders")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("POST /api/orders returns 503 Service Unavailable when Menu Service is down")
    void createOrder_MenuServiceDown_Returns503() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 1)));
        when(orderService.createOrder(any(), eq(1L), eq("CUSTOMER")))
                .thenThrow(new ServiceUnavailableException("Menu Service is currently unavailable."));

        mockMvc.perform(post("/api/orders")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503));
    }

    @Test
    @DisplayName("POST /api/orders returns 400 Bad Request on unavailable item and 403 on unauthorized access")
    void createOrder_UnavailableAndUnauthorized() throws Exception {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(8L, 1)));
        when(orderService.createOrder(any(), eq(1L), eq("CUSTOMER")))
                .thenThrow(new ItemUnavailableException("Item unavailable"));

        mockMvc.perform(post("/api/orders")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest());

        when(orderService.getOrderById(99L, 1L, "CUSTOMER"))
                .thenThrow(new UnauthorizedOrderAccessException("Access denied"));

        mockMvc.perform(get("/api/orders/99")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("PUT /api/orders/{id}/status updates status and returns 200 OK")
    void updateStatus_Returns200() throws Exception {
        OrderResponse res = new OrderResponse(10L, 1L, new BigDecimal("25.98"), OrderStatus.PREPARING,
                OrderType.DINE_IN, 7, null, LocalDateTime.now(), List.of());
        when(orderService.updateOrderStatus(eq(10L), any(UpdateStatusRequest.class))).thenReturn(res);

        mockMvc.perform(put("/api/orders/10/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(OrderStatus.PREPARING))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PREPARING"));
    }
}
