package com.klu.springmvc.client;

import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.ServiceUnavailableException;
import feign.Response;
import feign.codec.ErrorDecoder;

public class CustomFeignErrorDecoder implements ErrorDecoder {

    private final ErrorDecoder defaultDecoder = new Default();

    @Override
    public Exception decode(String methodKey, Response response) {
        if (response.status() == 404) {
            return new ResourceNotFoundException("Requested menu item was not found in Menu Service");
        }
        if (response.status() >= 500) {
            return new ServiceUnavailableException("Menu Service encountered an internal error (HTTP " + response.status() + ")");
        }
        return defaultDecoder.decode(methodKey, response);
    }
}
