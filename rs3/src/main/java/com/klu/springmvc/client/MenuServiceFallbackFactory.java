package com.klu.springmvc.client;

import com.klu.springmvc.dto.MenuItemDto;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.ServiceUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.openfeign.FallbackFactory;
import org.springframework.stereotype.Component;

@Component
public class MenuServiceFallbackFactory implements FallbackFactory<MenuServiceClient> {

    private static final Logger logger = LoggerFactory.getLogger(MenuServiceFallbackFactory.class);

    @Override
    public MenuServiceClient create(Throwable cause) {
        return new MenuServiceClient() {
            @Override
            public MenuItemDto getMenuItemById(Long id) {
                if (cause instanceof ResourceNotFoundException notFound) {
                    throw notFound;
                }
                logger.error("MenuServiceClient fallback triggered for itemId {}: {}",
                        id, cause != null ? cause.getMessage() : "Unknown error");
                throw new ServiceUnavailableException(
                        "Menu Service is currently unavailable. Please try again shortly.",
                        cause
                );
            }
        };
    }
}
