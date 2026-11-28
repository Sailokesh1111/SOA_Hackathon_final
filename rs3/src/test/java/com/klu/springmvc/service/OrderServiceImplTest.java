package com.klu.springmvc.service;

import com.klu.springmvc.client.MenuServiceClient;
import com.klu.springmvc.dto.*;
import com.klu.springmvc.exception.ItemUnavailableException;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.exception.UnauthorizedOrderAccessException;
import com.klu.springmvc.model.Order;
import com.klu.springmvc.model.OrderStatus;
import com.klu.springmvc.model.OrderType;
import com.klu.springmvc.repository.OrderRepository;
import com.klu.springmvc.service.impl.OrderServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private MenuServiceClient menuServiceClient;

    @InjectMocks
    private OrderServiceImpl orderService;

    private MenuItemDto availableDish;
    private MenuItemDto unavailableDish;

    @BeforeEach
    void setUp() {
        availableDish = new MenuItemDto(1L, "Chicken Biryani", "Spiced basmati rice", new BigDecimal("12.99"), "AVAILABLE");
        unavailableDish = new MenuItemDto(8L, "Burger", "Grilled patty", new BigDecimal("7.99"), "UNAVAILABLE");
    }

    @Test
    @DisplayName("CreateOrder calculates total and persists DINE_IN table number and kitchen notes")
    void createOrder_DineIn_Success() {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 2)));
        req.setOrderType(OrderType.DINE_IN);
        req.setTableNumber(7);
        req.setKitchenNotes("  No peanuts  ");

        when(menuServiceClient.getMenuItemById(1L)).thenReturn(availableDish);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setOrderId(100L);
            return o;
        });

        OrderResponse res = orderService.createOrder(req, 1L, "CUSTOMER");

        assertThat(res.getOrderId()).isEqualTo(100L);
        assertThat(res.getTotalAmount()).isEqualByComparingTo("25.98");
        assertThat(res.getOrderType()).isEqualTo(OrderType.DINE_IN);
        assertThat(res.getTableNumber()).isEqualTo(7);
        assertThat(res.getKitchenNotes()).isEqualTo("No peanuts");
    }

    @Test
    @DisplayName("CreateOrder clears tableNumber for TAKEAWAY orders")
    void createOrder_Takeaway_ClearsTableNumber() {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(1L, 1)));
        req.setOrderType(OrderType.TAKEAWAY);
        req.setTableNumber(5);

        when(menuServiceClient.getMenuItemById(1L)).thenReturn(availableDish);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setOrderId(101L);
            return o;
        });

        OrderResponse res = orderService.createOrder(req, 1L, "CUSTOMER");

        assertThat(res.getOrderType()).isEqualTo(OrderType.TAKEAWAY);
        assertThat(res.getTableNumber()).isNull();
    }

    @Test
    @DisplayName("CreateOrder rejects unavailable items with ItemUnavailableException")
    void createOrder_UnavailableItem_Throws() {
        CreateOrderRequest req = new CreateOrderRequest(1L, List.of(new OrderItemRequest(8L, 1)));
        when(menuServiceClient.getMenuItemById(8L)).thenReturn(unavailableDish);

        assertThatThrownBy(() -> orderService.createOrder(req, 1L, "CUSTOMER"))
                .isInstanceOf(ItemUnavailableException.class);
        verify(orderRepository, never()).save(any());
    }

    @Test
    @DisplayName("GetOrderById blocks CUSTOMER from reading another user's order")
    void getOrderById_DifferentCustomer_ThrowsForbidden() {
        Order order = new Order(55L, 2L, new BigDecimal("10.00"), OrderStatus.PLACED, null);
        when(orderRepository.findById(55L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.getOrderById(55L, 1L, "CUSTOMER"))
                .isInstanceOf(UnauthorizedOrderAccessException.class);
    }

    @Test
    @DisplayName("DeleteOrder prevents CUSTOMER from cancelling PREPARING order")
    void deleteOrder_NonPlacedByCustomer_Throws() {
        Order order = new Order(55L, 1L, new BigDecimal("10.00"), OrderStatus.PREPARING, null);
        when(orderRepository.findById(55L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.deleteOrder(55L, 1L, "CUSTOMER"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    @DisplayName("GetOrderById throws ResourceNotFoundException when missing")
    void getOrderById_Missing_Throws() {
        when(orderRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.getOrderById(999L, 1L, "ADMIN"))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
