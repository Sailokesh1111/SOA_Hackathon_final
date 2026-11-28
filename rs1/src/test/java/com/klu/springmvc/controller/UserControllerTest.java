package com.klu.springmvc.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.dto.UpdateProfileRequest;
import com.klu.springmvc.dto.UserResponse;
import com.klu.springmvc.exception.GlobalExceptionHandler;
import com.klu.springmvc.model.Role;
import com.klu.springmvc.service.UserService;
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

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {

    private MockMvc mockMvc;

    @Mock
    private UserService userService;

    @InjectMocks
    private UserController userController;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(userController)
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    @DisplayName("GET /api/users/{id} returns 403 Forbidden when non-admin accesses another user")
    void getUserById_CustomerAccessingOtherUser_Returns403() throws Exception {
        mockMvc.perform(get("/api/users/2")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    @DisplayName("GET /api/users/{id} returns 200 OK when user requests own profile")
    void getUserById_CustomerOwnProfile_Returns200() throws Exception {
        UserResponse res = new UserResponse(1L, "John", "john@example.com", Role.CUSTOMER, LocalDateTime.now());
        when(userService.getUserById(1L)).thenReturn(res);

        mockMvc.perform(get("/api/users/1")
                        .header("X-User-Id", 1L)
                        .header("X-User-Role", "CUSTOMER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("john@example.com"));
    }

    @Test
    @DisplayName("PUT /api/users/profile updates current user's profile and returns 200 OK")
    void updateProfile_Valid_Returns200() throws Exception {
        UpdateProfileRequest req = new UpdateProfileRequest("John Updated", "Dining");
        UserResponse res = new UserResponse(1L, "John Updated", "john@example.com", Role.CUSTOMER, LocalDateTime.now());
        when(userService.updateProfile(eq(1L), any(UpdateProfileRequest.class))).thenReturn(res);

        mockMvc.perform(put("/api/users/profile")
                        .header("X-User-Id", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("John Updated"));
    }
}
