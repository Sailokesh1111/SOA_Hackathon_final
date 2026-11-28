package com.klu.springmvc.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.dto.AvailabilityUpdateRequest;
import com.klu.springmvc.dto.MenuItemRequest;
import com.klu.springmvc.dto.MenuItemResponse;
import com.klu.springmvc.exception.GlobalExceptionHandler;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.model.AvailabilityStatus;
import com.klu.springmvc.service.MenuService;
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
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class MenuControllerTest {

    private MockMvc mockMvc;

    @Mock
    private MenuService menuService;

    @InjectMocks
    private MenuController menuController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(menuController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("GET /api/menu returns catalog items")
    void getMenu_Returns200() throws Exception {
        MenuItemResponse item = new MenuItemResponse(1L, "Pizza", "Artisanal crust", new BigDecimal("14.99"), AvailabilityStatus.AVAILABLE);
        when(menuService.getMenuItems(null, null)).thenReturn(List.of(item));

        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Pizza"));
    }

    @Test
    @DisplayName("GET /api/menu/{id} returns 404 Not Found when missing")
    void getMenuItem_Missing_Returns404() throws Exception {
        when(menuService.getMenuItemById(404L)).thenThrow(new ResourceNotFoundException("Menu item not found"));

        mockMvc.perform(get("/api/menu/404"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    @DisplayName("POST /api/menu returns 201 Created for valid item and 400 Bad Request for invalid item")
    void createMenuItem_ValidAndInvalid() throws Exception {
        MenuItemRequest validReq = new MenuItemRequest("Saffron Risotto", "Creamy arborio rice with saffron", new BigDecimal("21.00"), AvailabilityStatus.AVAILABLE);
        MenuItemResponse created = new MenuItemResponse(3L, "Saffron Risotto", "Creamy arborio rice with saffron", new BigDecimal("21.00"), AvailabilityStatus.AVAILABLE);
        when(menuService.createMenuItem(any(MenuItemRequest.class))).thenReturn(created);

        mockMvc.perform(post("/api/menu")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.itemId").value(3L));

        MenuItemRequest invalidReq = new MenuItemRequest("", "bad", new BigDecimal("-1.00"), null);
        mockMvc.perform(post("/api/menu")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalidReq)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    @DisplayName("PATCH /api/menu/{id}/availability and DELETE /api/menu/{id} succeed")
    void patchAndDeleteMenuItem() throws Exception {
        MenuItemResponse updated = new MenuItemResponse(1L, "Pizza", "Artisanal crust", new BigDecimal("14.99"), AvailabilityStatus.UNAVAILABLE);
        when(menuService.updateAvailability(eq(1L), any(AvailabilityUpdateRequest.class))).thenReturn(updated);
        doNothing().when(menuService).deleteMenuItem(1L);

        mockMvc.perform(patch("/api/menu/1/availability")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new AvailabilityUpdateRequest(AvailabilityStatus.UNAVAILABLE))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.availabilityStatus").value("UNAVAILABLE"));

        mockMvc.perform(delete("/api/menu/1"))
                .andExpect(status().isNoContent());
    }
}
