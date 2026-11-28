package com.klu.springmvc.service;

import com.klu.springmvc.dto.*;
import com.klu.springmvc.exception.InvalidCredentialsException;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.UserAlreadyExistsException;
import com.klu.springmvc.model.Role;
import com.klu.springmvc.model.User;
import com.klu.springmvc.repository.UserRepository;
import com.klu.springmvc.security.JwtTokenProvider;
import com.klu.springmvc.service.impl.UserServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private UserServiceImpl userService;

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = new User();
        existingUser.setId(1L);
        existingUser.setName("John Customer");
        existingUser.setEmail("customer@example.com");
        existingUser.setPassword("encodedPass");
        existingUser.setRole(Role.CUSTOMER);
    }

    @Test
    @DisplayName("Register creates new user with encoded password")
    void register_Success() {
        RegisterRequest req = new RegisterRequest("New Guest", "guest@example.com", "Secret@123", Role.CUSTOMER);
        when(userRepository.findByEmail("guest@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("Secret@123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });

        UserResponse res = userService.register(req);

        assertThat(res.getId()).isEqualTo(10L);
        assertThat(res.getEmail()).isEqualTo("guest@example.com");
        assertThat(res.getRole()).isEqualTo(Role.CUSTOMER);
    }

    @Test
    @DisplayName("Register throws UserAlreadyExistsException on duplicate email")
    void register_DuplicateEmail_ThrowsConflict() {
        RegisterRequest req = new RegisterRequest("Dup", "customer@example.com", "Secret@123", Role.CUSTOMER);
        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(existingUser));

        assertThatThrownBy(() -> userService.register(req))
                .isInstanceOf(UserAlreadyExistsException.class);
    }

    @Test
    @DisplayName("Login succeeds with valid password and issues JWT")
    void login_ValidCredentials_ReturnsAuthResponse() {
        LoginRequest req = new LoginRequest("customer@example.com", "Customer@123");
        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("Customer@123", "encodedPass")).thenReturn(true);
        when(jwtTokenProvider.generateToken(existingUser)).thenReturn("jwt-token");

        AuthResponse res = userService.login(req);

        assertThat(res.getToken()).isEqualTo("jwt-token");
        assertThat(res.getUserId()).isEqualTo(1L);
        assertThat(res.getRole()).isEqualTo(Role.CUSTOMER);
    }

    @Test
    @DisplayName("Login throws InvalidCredentialsException on wrong password")
    void login_WrongPassword_ThrowsInvalidCredentials() {
        LoginRequest req = new LoginRequest("customer@example.com", "wrong");
        when(userRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(existingUser));
        when(passwordEncoder.matches("wrong", "encodedPass")).thenReturn(false);

        assertThatThrownBy(() -> userService.login(req))
                .isInstanceOf(InvalidCredentialsException.class);
    }

    @Test
    @DisplayName("UpdateProfile updates name and department")
    void updateProfile_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(existingUser));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UserResponse res = userService.updateProfile(1L, new UpdateProfileRequest("Updated Name", "VIP Dining"));

        assertThat(res.getName()).isEqualTo("Updated Name");
        assertThat(res.getDepartment()).isEqualTo("VIP Dining");
    }

    @Test
    @DisplayName("GetUserById throws ResourceNotFoundException when missing")
    void getUserById_NotFound_Throws() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
