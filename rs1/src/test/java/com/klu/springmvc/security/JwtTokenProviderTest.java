package com.klu.springmvc.security;

import com.klu.springmvc.model.Role;
import com.klu.springmvc.model.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class JwtTokenProviderTest {

    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    private User sampleUser() {
        User user = new User();
        user.setId(7L);
        user.setName("John Customer");
        user.setEmail("john@example.com");
        user.setRole(Role.CUSTOMER);
        return user;
    }

    @Test
    @DisplayName("Generated JWT contains valid claims and passes validation")
    void generateAndValidateToken_Success() {
        JwtTokenProvider provider = new JwtTokenProvider(SECRET, 60_000L);
        String token = provider.generateToken(sampleUser());

        assertThat(provider.validateToken(token)).isTrue();
        assertThat(provider.getUserIdFromToken(token)).isEqualTo(7L);
        assertThat(provider.getEmailFromToken(token)).isEqualTo("john@example.com");
        assertThat(provider.getRoleFromToken(token)).isEqualTo("CUSTOMER");
    }

    @Test
    @DisplayName("Expired JWT token fails validation")
    void validateToken_Expired_ReturnsFalse() {
        JwtTokenProvider expiredProvider = new JwtTokenProvider(SECRET, -5_000L);
        String expiredToken = expiredProvider.generateToken(sampleUser());

        assertThat(expiredProvider.validateToken(expiredToken)).isFalse();
    }
}
