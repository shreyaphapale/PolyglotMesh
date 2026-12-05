package com.polyglotmesh.backend.validation;

import com.polyglotmesh.backend.model.ExecutionRequest;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ExecutionValidatorTest {

    @Test
    void shouldRejectNullRequest() {
        assertEquals("Execution request cannot be null",
                ExecutionValidator.validate(null));
    }

    @Test
    void shouldRejectMissingLanguage() {
        ExecutionRequest request =
                new ExecutionRequest(null, "print('Hello')");

        assertEquals("Programming language is required",
                ExecutionValidator.validate(request));
    }

    @Test
    void shouldRejectEmptyCode() {
        ExecutionRequest request =
                new ExecutionRequest("python", " ");

        assertEquals("Source code cannot be empty",
                ExecutionValidator.validate(request));
    }

    @Test
    void shouldAcceptValidRequest() {
        ExecutionRequest request =
                new ExecutionRequest("python", "print('Hello')");

        assertNull(ExecutionValidator.validate(request));
    }
}