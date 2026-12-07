
package com.polyglotmesh.backend.service;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
class ExecutionServiceTest {

    @Autowired
    private ExecutionService executionService;

    @Test
    void shouldExecutePythonCode() {
        String output = executionService.execute(
                "python",
                "print('Python Test Passed')"
        );
        assertTrue(output.contains("Python Test Passed"));
    }

    @Test
    void shouldExecuteJavaScriptCode() {
        String output = executionService.execute(
                "javascript",
                "console.log('JavaScript Test Passed')"
        );
        assertTrue(output.contains("JavaScript Test Passed"));
    }

    @Test
    void shouldRejectUnsupportedLanguage() {
        IllegalArgumentException exception = assertThrows(
                IllegalArgumentException.class,
                () -> executionService.execute("ruby", "puts 'Hello'")
        );

        assertTrue(exception.getMessage().contains("Unsupported language"));
    }
}
