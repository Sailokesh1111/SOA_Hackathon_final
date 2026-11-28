package com.klu.springmvc.service;

import com.klu.springmvc.dto.AuthResponse;
import com.klu.springmvc.dto.LoginRequest;
import com.klu.springmvc.dto.RegisterRequest;
import com.klu.springmvc.dto.UpdateProfileRequest;
import com.klu.springmvc.dto.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    UserResponse getUserById(Long id);
    UserResponse updateProfile(Long id, UpdateProfileRequest request);
    List<UserResponse> getAllUsers();
    void updatePassword(String emailOrUsername, String newPassword);
    void deleteUser(Long id);
}

