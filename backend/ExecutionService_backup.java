
package com.polyglotmesh.backend.service;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

@Service
public class ExecutionService {

    private static final Set<String> SUPPORTED_LANGUAGES =
            Set.of("python", "js", "javascript");

    public String execute(String language, String code) {

        if (language == null || code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Language and code must not be empty."
            );
        }

        String selectedLanguage =
                language.toLowerCase(Locale.ROOT).trim();

        if (!SUPPORTED_LANGUAGES.contains(selectedLanguage)) {
            throw new IllegalArgumentException(
                    "Unsupported language. Use Python or JavaScript."
            );
        }

        if (selectedLanguage.equals("javascript")) {
            selectedLanguage = "js";
        }

        ByteArrayOutputStream output = new ByteArrayOutputStream();
        ByteArrayOutputStream errors = new ByteArrayOutputStream();

        try (
                PrintStream out = new PrintStream(
                        output, true, StandardCharsets.UTF_8);
                PrintStream err = new PrintStream(
                        errors, true, StandardCharsets.UTF_8);
                Context context = Context.newBuilder(selectedLanguage)
                        .allowAllAccess(false)
                        .allowHostAccess(HostAccess.NONE)
                        .allowIO(false)
                        .allowNativeAccess(false)
                        .allowCreateThread(false)
                        .out(out)
                        .err(err)
                        .build()
        ) {
            Value result = context.eval(selectedLanguage, code);

            String consoleOutput =
                    output.toString(StandardCharsets.UTF_8);

            if (!consoleOutput.isBlank()) {
                return consoleOutput;
            }

            if (result != null && !result.isNull()) {
                return result.toString();
            }

            return "Code executed successfully. No output.";

        } catch (Exception exception) {

            String errorOutput =
                    errors.toString(StandardCharsets.UTF_8);

            if (!errorOutput.isBlank()) {
                return "Execution error: " + errorOutput;
            }

            throw new IllegalArgumentException(
                    "Execution error: " + exception.getMessage(),
                    exception
            );
        }
    }
}
