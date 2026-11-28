package com.klu.springmvc.client;

import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.ServiceUnavailableException;
import feign.Request;
import feign.Response;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Collections;

import static org.assertj.core.api.Assertions.assertThat;

class CustomFeignErrorDecoderTest {

    private final CustomFeignErrorDecoder decoder = new CustomFeignErrorDecoder();

    private Response responseWithStatus(int status) {
        Request req = Request.create(Request.HttpMethod.GET, "/api/menu/99", Collections.emptyMap(), null, StandardCharsets.UTF_8, null);
        return Response.builder()
                .status(status)
                .reason("Error")
                .request(req)
                .headers(Collections.emptyMap())
                .build();
    }

    @Test
    @DisplayName("404 from Menu Service decodes to ResourceNotFoundException")
    void decode404_ReturnsResourceNotFound() {
        Exception ex = decoder.decode("MenuServiceClient#getMenuItemById(Long)", responseWithStatus(404));
        assertThat(ex).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("503 from Menu Service decodes to ServiceUnavailableException")
    void decode503_ReturnsServiceUnavailable() {
        Exception ex = decoder.decode("MenuServiceClient#getMenuItemById(Long)", responseWithStatus(503));
        assertThat(ex).isInstanceOf(ServiceUnavailableException.class);
    }
}
