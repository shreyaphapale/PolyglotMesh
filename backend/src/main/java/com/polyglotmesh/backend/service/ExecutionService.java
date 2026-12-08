
package com.polyglotmesh.backend.service;

import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.Value;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.OutputStream;
import java.io.IOException;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

@Service
public class ExecutionService {

    private static final Set<String> SUPPORTED_LANGUAGES =
            Set.of("python", "js", "javascript");

    private static final int MAX_CODE_LENGTH = 20_000;
    private static final int MAX_OUTPUT_SIZE = 16_384;

    public String execute(String language, String code) {

        if (language == null || code == null || code.isBlank()) {
            throw new IllegalArgumentException(
                    "Language and code must not be empty."
            );
        }

        if (code.length() > MAX_CODE_LENGTH) {
            throw new IllegalArgumentException(
                    "Code exceeds the maximum allowed length of "
                            + MAX_CODE_LENGTH + " characters."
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

        BoundedOutputStream output =
                new BoundedOutputStream(MAX_OUTPUT_SIZE);

        BoundedOutputStream errors =
                new BoundedOutputStream(MAX_OUTPUT_SIZE);

        try (
                PrintStream out = new PrintStream(
                        output, true, StandardCharsets.UTF_8
                );
                PrintStream err = new PrintStream(
                        errors, true, StandardCharsets.UTF_8
                );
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
                    output.getText();

            if (output.isTruncated()) {
                consoleOutput += "\n[Output truncated: size limit reached]";
            }

            if (!consoleOutput.isBlank()) {
                return consoleOutput;
            }

            if (result != null && !result.isNull()) {
                return result.toString();
            }

            return "Code executed successfully. No output.";

        } catch (Exception exception) {

            String errorOutput = errors.getText();

            if (errors.isTruncated()) {
                errorOutput += "\n[Error output truncated]";
            }

            if (!errorOutput.isBlank()) {
                return "Execution error: " + errorOutput;
            }

            return "Execution error: " + exception.getMessage();
        }
    }

    private static class BoundedOutputStream extends OutputStream {

        private final int maximumSize;
        private final ByteArrayOutputStream buffer =
                new ByteArrayOutputStream();

        private boolean truncated = false;

        BoundedOutputStream(int maximumSize) {
            this.maximumSize = maximumSize;
        }

        @Override
        public void write(int value) {
            if (buffer.size() < maximumSize) {
                buffer.write(value);
            } else {
                truncated = true;
            }
        }

        @Override
        public void write(byte[] data, int offset, int length)
                throws IOException {

            int remaining = maximumSize - buffer.size();

            if (remaining <= 0) {
                truncated = true;
                return;
            }

            int allowed = Math.min(length, remaining);

            buffer.write(data, offset, allowed);

            if (allowed < length) {
                truncated = true;
            }
        }

        String getText() {
            return buffer.toString(StandardCharsets.UTF_8);
        }

        boolean isTruncated() {
            return truncated;
        }
    }
}
