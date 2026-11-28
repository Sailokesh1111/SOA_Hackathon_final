package com.klu.springmvc.service.impl;

import com.klu.springmvc.dto.AuthResponse;
import com.klu.springmvc.dto.LoginRequest;
import com.klu.springmvc.dto.RegisterRequest;
import com.klu.springmvc.dto.UpdateProfileRequest;
import com.klu.springmvc.dto.UserResponse;
import com.klu.springmvc.model.User;
import com.klu.springmvc.exception.InvalidCredentialsException;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.UserAlreadyExistsException;
import com.klu.springmvc.repository.UserRepository;
import com.klu.springmvc.security.JwtTokenProvider;
import com.klu.springmvc.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public UserServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    public UserResponse register(RegisterRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        java.util.Optional<User> existing = userRepository.findByEmail(email);

        if (existing.isPresent()) {
            throw new UserAlreadyExistsException("User already exists with email: " + email);
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setUsername(request.getUsername() != null && !request.getUsername().isBlank()
                ? request.getUsername().toLowerCase().trim()
                : email.split("@")[0]);
        user.setDepartment(request.getDepartment());
        user.setMustResetPassword(request.getMustResetPassword() != null ? request.getMustResetPassword() : false);

        User savedUser = userRepository.save(user);
        return UserResponse.fromEntity(savedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getEmail().toLowerCase().trim();
        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByUsername(identifier))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        String token = jwtTokenProvider.generateToken(user);

        return new AuthResponse(
                token,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getMustResetPassword() != null ? user.getMustResetPassword() : false,
                user.getUsername(),
                user.getDepartment()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return UserResponse.fromEntity(user);
    }

    @Override
    public UserResponse updateProfile(Long id, UpdateProfileRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setName(request.getName().trim());
        if (request.getDepartment() != null) {
            user.setDepartment(request.getDepartment().trim());
        }
        User updatedUser = userRepository.save(user);
        return UserResponse.fromEntity(updatedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserResponse::fromEntity)
                .collect(Collectors.toList());
    }

    @Override
    public void updatePassword(String emailOrUsername, String newPassword) {
        String identifier = emailOrUsername.toLowerCase().trim();
        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByUsername(identifier))
                .orElseThrow(() -> new ResourceNotFoundException("User not found with identifier: " + identifier));

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setMustResetPassword(false);
        userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        userRepository.delete(user);
    }
}

