package com.indefatigables.interngate.internship.evaluation;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/supervisor/evaluation")
@RequiredArgsConstructor
public class SupervisorEvaluationController {

    private final SupervisorEvaluationService evaluationService;
    @PostMapping("/submit")
    public ResponseEntity<Void> submit(@Valid @RequestBody SupervisorEvaluationRequestDTO request) {
        evaluationService.submitEvaluation(request);
        return ResponseEntity.noContent().build();
    }
}