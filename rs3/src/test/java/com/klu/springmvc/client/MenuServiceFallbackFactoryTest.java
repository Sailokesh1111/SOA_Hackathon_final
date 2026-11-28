package com.klu.springmvc.client;

import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.ServiceUnavailableException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

class MenuServiceFallbackFactoryTest {

    private final MenuServiceFallbackFactory factory = new MenuServiceFallbackFactory();

    @Test
    @DisplayName("Fallback rethrows ResourceNotFoundException for 404 causes")
    void fallback_ResourceNotFound_Rethrows404() {
        MenuServiceClient client = factory.create(new ResourceNotFoundException("Not found"));
        assertThatThrownBy(() -> client.getMenuItemById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Fallback throws ServiceUnavailableException when Menu Service is down")
    void fallback_NetworkFailure_ThrowsServiceUnavailable() {
        MenuServiceClient client = factory.create(new RuntimeException("Connection refused"));
        assertThatThrownBy(() -> client.getMenuItemById(1L))
                .isInstanceOf(ServiceUnavailableException.class)
                .hasMessageContaining("Menu Service is currently unavailable");
    }
}
