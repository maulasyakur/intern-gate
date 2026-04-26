package com.indefatigables.interngate.auth;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Authentication management APIs")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user", description = "Register a new user with the provided details")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    @Operation(summary = "User login", description = "Authenticate user and return JWT token")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Change password", description = "Change the password for the authenticated user")
    public void changePassword(
        @AuthenticationPrincipal String email,
        @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(email, request);
    }
<<<<<<< Updated upstream
=======

    @PostMapping("/refresh-token")
    public AuthResponse refreshToken(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();

        if (cookies == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No refresh token");
        }

        String refreshToken = Arrays.stream(cookies)
            .filter(c -> "refreshToken".equals(c.getName()))
            .map(Cookie::getValue)
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "No refresh token"));

        return authService.refreshToken(refreshToken);
    }

    @PostMapping("/login")
    public AuthResponse login(
        @Valid @RequestBody LoginRequest request,
        HttpServletResponse response
    ) {
        AuthResponse auth = authService.login(request);
        response.addCookie(buildRefreshCookie(auth.refreshToken()));
        // return without refreshToken in body — frontend doesn't need it
        return new AuthResponse(auth.accessToken(), null, auth.role(), auth.mustChangePassword());
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(
        @Valid @RequestBody RegisterRequest request,
        HttpServletResponse response
    ) {
        AuthResponse auth = authService.register(request);
        response.addCookie(buildRefreshCookie(auth.refreshToken()));
        return new AuthResponse(auth.accessToken(), null, auth.role(), auth.mustChangePassword());
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpServletResponse response) {
        Cookie cookie = buildRefreshCookie("");
        cookie.setMaxAge(0); // delete the cookie
        response.addCookie(cookie);
    }

    private Cookie buildRefreshCookie(String value) {
        Cookie cookie = new Cookie("refreshToken", value);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);       // only sent over HTTPS
        cookie.setPath("/api/v1/auth/refresh-token"); // only sent to this endpoint
        cookie.setMaxAge(7 * 24 * 60 * 60); // 7 days in seconds
        return cookie;
    }
>>>>>>> Stashed changes
}
