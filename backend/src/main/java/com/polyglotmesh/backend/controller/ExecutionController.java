package com.polyglotmesh.backend.controller;

import com.polyglotmesh.backend.model.ExecutionRequest;
import com.polyglotmesh.backend.model.ExecutionResponse;
import com.polyglotmesh.backend.service.ExecutionService;
import com.polyglotmesh.backend.validation.ExecutionValidator;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Locale;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/api")
public class ExecutionController {

    private final ExecutionService executionService;

    public ExecutionController(ExecutionService executionService) {
        this.executionService = executionService;
    }

    @PostMapping("/execute")
    public ResponseEntity<ExecutionResponse> execute(
            @RequestBody ExecutionRequest request) {

        String validationError = ExecutionValidator.validate(request);

        if (validationError != null) {
            return ResponseEntity.badRequest().body(
                new ExecutionResponse(
                    null, validationError, false, 0
                )
            );
        }

        long startTime = System.nanoTime();

        try {
            String output = executionService.execute(
                request.getLanguage(),
                request.getCode()
            );

            long executionTimeMs =
                (System.nanoTime() - startTime) / 1_000_000;

            if (isExecutionError(output)) {
                return ResponseEntity.ok(
                    new ExecutionResponse(
                        null, output, false, executionTimeMs
                    )
                );
            }

            return ResponseEntity.ok(
                new ExecutionResponse(
                    output, null, true, executionTimeMs
                )
            );

        } catch (Exception e) {

            long executionTimeMs =
                (System.nanoTime() - startTime) / 1_000_000;

            return ResponseEntity.badRequest().body(
                new ExecutionResponse(
                    null, e.getMessage(), false, executionTimeMs
                )
            );
        }
    }

    private boolean isExecutionError(String output) {

        if (output == null) {
            return false;
        }

        String message = output.toLowerCase(Locale.ROOT);

        return message.startsWith("compilation error:")
                || message.startsWith("execution error:")
                || message.startsWith("java execution error:")
                || message.startsWith("compilation timed out.")
                || message.startsWith("java execution timed out.");
    }
}