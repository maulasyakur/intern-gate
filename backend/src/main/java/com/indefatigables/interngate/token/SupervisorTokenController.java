package com.indefatigables.interngate.token;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/supervisor")
@RequiredArgsConstructor
public class SupervisorTokenController {

    private final SupervisorTokenService supervisorTokenService;

    @GetMapping("/validate")
    public ResponseEntity<Void> validate(@RequestParam String token) {
        supervisorTokenService.validateToken(token);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/verify")
    public ResponseEntity<SupervisorRegistrationDetailsDTO> verify(@Valid @RequestBody SupervisorVerifyRequest request) {
        SupervisorRegistrationDetailsDTO details = supervisorTokenService.verify(request.getToken(), request.getOtp());
        return ResponseEntity.ok(details);
    }

    @PostMapping("/confirm")
    public ResponseEntity<Void> confirm(@Valid @RequestBody SupervisorVerifyRequest request) {
        supervisorTokenService.confirm(request.getToken(), request.getOtp());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reject")
    public ResponseEntity<Void> reject(@Valid @RequestBody SupervisorRejectRequest request) {
        supervisorTokenService.reject(request.getToken(), request.getOtp(), request.getFeedback());
        return ResponseEntity.noContent().build();
    }
}
