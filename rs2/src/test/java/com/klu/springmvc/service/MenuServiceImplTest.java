package com.klu.springmvc.service;

import com.klu.springmvc.dto.AvailabilityUpdateRequest;
import com.klu.springmvc.dto.MenuItemRequest;
import com.klu.springmvc.dto.MenuItemResponse;
import com.klu.springmvc.exception.ResourceNotFoundException;
import com.klu.springmvc.model.AvailabilityStatus;
import com.klu.springmvc.model.MenuItem;
import com.klu.springmvc.repository.MenuItemRepository;
import com.klu.springmvc.service.impl.MenuServiceImpl;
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
class MenuServiceImplTest {

    @Mock
    private MenuItemRepository menuItemRepository;

    @InjectMocks
    private MenuServiceImpl menuService;

    private MenuItem biryani;

    @BeforeEach
    void setUp() {
        biryani = new MenuItem(1L, "Chicken Biryani", "Aromatic spiced basmati rice", new BigDecimal("12.99"), AvailabilityStatus.AVAILABLE);
    }

    @Test
    @DisplayName("Customers see only AVAILABLE items when status param is omitted")
    void getMenuItems_CustomerRole_ReturnsOnlyAvailable() {
        when(menuItemRepository.findByAvailabilityStatus(AvailabilityStatus.AVAILABLE))
                .thenReturn(List.of(biryani));

        List<MenuItemResponse> result = menuService.getMenuItems(null, "CUSTOMER");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getName()).isEqualTo("Chicken Biryani");
    }

    @Test
    @DisplayName("Admin sees all menu items including UNAVAILABLE")
    void getMenuItems_AdminRole_ReturnsAll() {
        MenuItem burger = new MenuItem(2L, "Burger", "Grilled patty", new BigDecimal("7.99"), AvailabilityStatus.UNAVAILABLE);
        when(menuItemRepository.findAll()).thenReturn(List.of(biryani, burger));

        List<MenuItemResponse> result = menuService.getMenuItems(null, "ADMIN");

        assertThat(result).hasSize(2);
    }

    @Test
    @DisplayName("CreateMenuItem persists trimmed item")
    void createMenuItem_Success() {
        MenuItemRequest req = new MenuItemRequest("  Truffle Pasta  ", "Fresh handmade pasta", new BigDecimal("18.50"), AvailabilityStatus.AVAILABLE);
        when(menuItemRepository.save(any(MenuItem.class))).thenAnswer(inv -> {
            MenuItem saved = inv.getArgument(0);
            saved.setItemId(5L);
            return saved;
        });

        MenuItemResponse res = menuService.createMenuItem(req);

        assertThat(res.getItemId()).isEqualTo(5L);
        assertThat(res.getName()).isEqualTo("Truffle Pasta");
    }

    @Test
    @DisplayName("UpdateAvailability toggles status cleanly")
    void updateAvailability_Success() {
        when(menuItemRepository.findById(1L)).thenReturn(Optional.of(biryani));
        when(menuItemRepository.save(any(MenuItem.class))).thenAnswer(inv -> inv.getArgument(0));

        MenuItemResponse res = menuService.updateAvailability(1L, new AvailabilityUpdateRequest(AvailabilityStatus.UNAVAILABLE));

        assertThat(res.getAvailabilityStatus()).isEqualTo(AvailabilityStatus.UNAVAILABLE);
    }

    @Test
    @DisplayName("GetMenuItemById throws ResourceNotFoundException when missing")
    void getMenuItemById_NotFound_Throws() {
        when(menuItemRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> menuService.getMenuItemById(999L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
