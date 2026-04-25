package com.indefatigables.interngate.internship.evaluation;

import com.indefatigables.interngate.token.SupervisorRegistrationDetailsDTO;
import com.indefatigables.interngate.token.SupervisorVerifyRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/supervisor/evaluation")
@RequiredArgsConstructor
public class SupervisorEvaluationController {

    private final SupervisorEvaluationService evaluationService;
    // Stage 1: Gate page load
    @GetMapping("/validate")
    public ResponseEntity<Void> validate(@RequestParam String token) {
        evaluationService.validateToken(token);
        return ResponseEntity.ok().build();
    }

    // Stage 2: OTP verification returning student details
    @PostMapping("/verify")
    public ResponseEntity<SupervisorRegistrationDetailsDTO> verify(@Valid @RequestBody SupervisorVerifyRequest request) {
        SupervisorRegistrationDetailsDTO details = evaluationService.verifyAndGetDetails(request.getToken(), request.getOtp());
        return ResponseEntity.ok(details);
    }

    // Stage 3: Final form submission
    @PostMapping("/submit")
    public ResponseEntity<Void> submit(@Valid @RequestBody SupervisorEvaluationRequestDTO request) {
        evaluationService.submitEvaluation(request);
        return ResponseEntity.noContent().build();
    }
}