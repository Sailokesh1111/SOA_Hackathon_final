package com.restaurant.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.web.reactive.function.server.RequestPredicates;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerResponse;

import java.net.URI;

/**
 * Redirects requests for the gateway root path ("/") directly to the aggregated Swagger UI portal.
 */
@Configuration
public class RootRedirectConfig {

    @Bean
    public RouterFunction<ServerResponse> rootToSwaggerRedirect() {
        return RouterFunctions.route(
                RequestPredicates.GET("/"),
                request -> ServerResponse.status(HttpStatus.FOUND)
                        .location(URI.create("/swagger-ui.html"))
                        .build()
        );
    }
}
