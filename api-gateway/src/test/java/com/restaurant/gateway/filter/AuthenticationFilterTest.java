package com.restaurant.gateway.filter;

import com.restaurant.gateway.security.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.concurrent.atomic.AtomicReference;

import static org.assertj.core.api.Assertions.assertThat;

class AuthenticationFilterTest {

    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private AuthenticationFilter filter;
    private SecretKey signingKey;

    @BeforeEach
    void setUp() {
        JwtUtil jwtUtil = new JwtUtil(SECRET);
        filter = new AuthenticationFilter(jwtUtil);
        signingKey = Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8));
    }

    private String tokenFor(Long userId, String email, String role, long offsetMs) {
        Date now = new Date();
        return Jwts.builder()
                .subject(email)
                .claim("userId", userId)
                .claim("role", role)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + offsetMs))
                .signWith(signingKey)
                .compact();
    }

    @Test
    @DisplayName("Public endpoints bypass JWT validation")
    void publicEndpoint_PassesWithoutToken() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/auth/login").build());
        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();
        GatewayFilterChain chain = ex -> {
            forwarded.set(ex);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();
        assertThat(forwarded.get()).isNotNull();
    }

    @Test
    @DisplayName("Protected endpoint without Authorization header returns 401 Unauthorized")
    void protectedEndpoint_MissingToken_Returns401() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders").build());
        GatewayFilterChain chain = ex -> Mono.empty();

        filter.filter(exchange, chain).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("Expired JWT token returns 401 Unauthorized with expiration message")
    void protectedEndpoint_ExpiredToken_Returns401() {
        String expired = tokenFor(1L, "customer@example.com", "CUSTOMER", -10_000L);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + expired)
                        .build());

        filter.filter(exchange, ex -> Mono.empty()).block();
        assertThat(exchange.getResponse().getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    @DisplayName("CUSTOMER role is forbidden (403) from creating menu items or viewing all orders")
    void customerRole_ForbiddenFromAdminAndAllOrders() {
        String customerToken = tokenFor(1L, "customer@example.com", "CUSTOMER", 60_000L);

        MockServerWebExchange menuPost = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/menu")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .build());
        filter.filter(menuPost, ex -> Mono.empty()).block();
        assertThat(menuPost.getResponse().getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);

        MockServerWebExchange allOrders = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/orders")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .build());
        filter.filter(allOrders, ex -> Mono.empty()).block();
        assertThat(allOrders.getResponse().getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN);
    }

    @Test
    @DisplayName("Valid STAFF token passes and injects X-User-Id, X-User-Role, X-User-Email headers")
    void staffRole_InjectsIdentityHeaders() {
        String staffToken = tokenFor(3L, "staff@example.com", "STAFF", 60_000L);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.put("/api/orders/10/status")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + staffToken)
                        .build());
        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();

        filter.filter(exchange, ex -> {
            forwarded.set(ex);
            return Mono.empty();
        }).block();

        assertThat(forwarded.get()).isNotNull();
        assertThat(forwarded.get().getRequest().getHeaders().getFirst("X-User-Id")).isEqualTo("3");
        assertThat(forwarded.get().getRequest().getHeaders().getFirst("X-User-Role")).isEqualTo("STAFF");
        assertThat(forwarded.get().getRequest().getHeaders().getFirst("X-User-Email")).isEqualTo("staff@example.com");
    }
}
