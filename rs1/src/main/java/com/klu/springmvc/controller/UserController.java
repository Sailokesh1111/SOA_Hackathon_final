package com.klu.springmvc.controller;

import com.klu.springmvc.dto.UpdateProfileRequest;
import com.klu.springmvc.dto.UserResponse;
import com.klu.springmvc.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getCurrentUserProfile(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestParam(value = "userId", required = false) Long paramUserId) {
        Long targetId = headerUserId != null ? headerUserId : paramUserId;
        if (targetId == null) {
            throw new IllegalArgumentException("User ID is required via authentication token or userId parameter");
        }
        UserResponse response = userService.getUserById(targetId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateCurrentUserProfile(
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestParam(value = "userId", required = false) Long paramUserId,
            @Valid @RequestBody UpdateProfileRequest request) {
        Long targetId = headerUserId != null ? headerUserId : paramUserId;
        if (targetId == null) {
            throw new IllegalArgumentException("User ID is required via authentication token or userId parameter");
        }
        UserResponse response = userService.updateProfile(targetId, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", required = false) Long headerUserId,
            @RequestHeader(value = "X-User-Role", required = false) String headerUserRole,
            Authentication authentication) {
        boolean isAdmin = "ADMIN".equalsIgnoreCase(headerUserRole) ||
                (authentication != null && authentication.getAuthorities().stream()
                        .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority())));
        if (!isAdmin && headerUserId != null && !headerUserId.equals(id)) {
            throw new AccessDeniedException("Access denied: You can only view your own user profile");
        }
        UserResponse response = userService.getUserById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userService.getAllUsers();
        return ResponseEntity.ok(users);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }
}
