package com.restaurant.gateway.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilTest {

    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private JwtUtil jwtUtil;
    private SecretKey signingKey;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(SECRET);
        signingKey = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    private String buildToken(Long userId, String email, String role, long offsetMillis) {
        Date now = new Date();
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + offsetMillis))
                .signWith(signingKey)
                .compact();
    }

    @Test
    @DisplayName("Valid JWT token passes validation and exposes expected claims")
    void validateToken_Valid_ReturnsTrueAndClaims() {
        String token = buildToken(42L, "alice@example.com", "ADMIN", 60_000L);

        assertThat(jwtUtil.validateToken(token)).isTrue();
        assertThat(jwtUtil.isTokenExpired(token)).isFalse();
        assertThat(jwtUtil.getEmail(token)).isEqualTo("alice@example.com");
        assertThat(jwtUtil.getUserId(token)).isEqualTo(42L);
        assertThat(jwtUtil.getRole(token)).isEqualTo("ADMIN");
    }

    @Test
    @DisplayName("Expired JWT token fails validation and is flagged as expired")
    void validateToken_Expired_ReturnsFalseAndIsExpired() {
        String expired = buildToken(1L, "customer@example.com", "CUSTOMER", -5_000L);

        assertThat(jwtUtil.validateToken(expired)).isFalse();
        assertThat(jwtUtil.isTokenExpired(expired)).isTrue();
    }

    @Test
    @DisplayName("Tampered or malformed JWT token fails validation cleanly")
    void validateToken_InvalidSignatureOrMalformed_ReturnsFalse() {
        String valid = buildToken(1L, "customer@example.com", "CUSTOMER", 60_000L);
        String tampered = valid.substring(0, valid.length() - 4) + "abcd";

        assertThat(jwtUtil.validateToken(tampered)).isFalse();
        assertThat(jwtUtil.validateToken("not.a.jwt")).isFalse();
        assertThat(jwtUtil.isTokenExpired("not.a.jwt")).isFalse();
    }
}
