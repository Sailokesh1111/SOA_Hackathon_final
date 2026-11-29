package com.restaurant.gateway.config;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.reactive.server.WebTestClient;

class RootRedirectConfigTest {

    @Test
    void rootPathRedirectsToSwaggerUi() {
        WebTestClient client = WebTestClient
                .bindToRouterFunction(new RootRedirectConfig().rootToSwaggerRedirect())
                .build();

        client.get()
                .uri("/")
                .exchange()
                .expectStatus().isFound()
                .expectHeader().valueEquals("Location", "/swagger-ui.html");
    }
}
