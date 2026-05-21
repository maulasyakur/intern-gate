package com.indefatigables.interngate.user;

import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public UserProfileResponseDTO getMyProfile(@AuthenticationPrincipal String email) {
        return userService.getCurrentUserProfile(email);
    }

    @PutMapping("/me")
    public UserProfileResponseDTO updateMyProfile(
        @AuthenticationPrincipal String email,
        @Valid @RequestBody UpdateUserProfileRequestDTO request
    ) {
        return userService.updateCurrentUserProfile(email, request);
    }
}