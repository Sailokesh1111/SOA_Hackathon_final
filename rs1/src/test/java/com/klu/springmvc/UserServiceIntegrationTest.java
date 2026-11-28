package com.klu.springmvc;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.klu.springmvc.dto.LoginRequest;
import com.klu.springmvc.dto.RegisterRequest;
import com.klu.springmvc.dto.UpdateProfileRequest;
import com.klu.springmvc.model.Role;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class UserServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("End-to-end User Auth Integration: Register -> Login -> Protected Profile GET/PUT")
    void fullAuthAndProfileFlow() throws Exception {
        RegisterRequest reg = new RegisterRequest("Integration Guest", "intguest@example.com", "Guest@1234", Role.CUSTOMER);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("intguest@example.com"));

        LoginRequest login = new LoginRequest("intguest@example.com", "Guest@1234");
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = json.get("token").asText();
        Long userId = json.get("userId").asLong();
        assertThat(token).isNotBlank();

        // Unauthenticated profile request is blocked (401)
        mockMvc.perform(get("/api/users/" + userId))
                .andExpect(status().isUnauthorized());

        // Authenticated profile update succeeds (200)
        UpdateProfileRequest update = new UpdateProfileRequest("Updated Guest", "Lounge");
        mockMvc.perform(put("/api/users/profile")
                        .header("Authorization", "Bearer " + token)
                        .header("X-User-Id", userId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Guest"));
    }
}
