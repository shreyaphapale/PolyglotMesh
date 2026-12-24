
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
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

@Service
public class ExecutionService {

    private static final Set<String> SUPPORTED_LANGUAGES =
            Set.of("python", "js", "javascript", "java");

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
                    "Unsupported language. Use Python, JavaScript or Java."
            );
        }

        if (selectedLanguage.equals("javascript")) {
            selectedLanguage = "js";
        }

        if (selectedLanguage.equals("java")) {
            return executeJava(code);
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

            String consoleOutput = output.getText();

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

    private String executeJava(String code) {

        Path tempDirectory = null;

        try {
            tempDirectory = Files.createTempDirectory("polyglotmesh-");

            Path sourceFile = tempDirectory.resolve("Main.java");
            Path outputFile = tempDirectory.resolve("output.txt");

            Files.writeString(sourceFile, code, StandardCharsets.UTF_8);

            boolean windows = System.getProperty("os.name")
                    .toLowerCase(Locale.ROOT).contains("win");

            String extension = windows ? ".exe" : "";

            Path javaBin = Path.of(
                    System.getProperty("java.home"), "bin"
            );

            String javac = javaBin.resolve("javac" + extension).toString();
            String java = javaBin.resolve("java" + extension).toString();

            // Compile Java source code.
            Process compiler = new ProcessBuilder(
                    javac,
                    "-encoding", "UTF-8",
                    "-d", tempDirectory.toString(),
                    sourceFile.toString()
            )
                    .redirectErrorStream(true)
                    .redirectOutput(outputFile.toFile())
                    .start();

            if (!compiler.waitFor(30, TimeUnit.SECONDS)) {
    compiler.destroyForcibly();
    compiler.waitFor(2, TimeUnit.SECONDS);
    return "Java compilation timed out after 30 seconds.";
}

            String compilerOutput = readLimitedOutput(outputFile);

            if (compiler.exitValue() != 0) {
                return "Compilation error:\n" + compilerOutput;
            }

            // Run the compiled Java program.
            Process program = new ProcessBuilder(
                    java,
                    "-cp", tempDirectory.toString(),
                    "Main"
            )
                    .redirectErrorStream(true)
                    .redirectOutput(outputFile.toFile())
                    .start();

            if (!program.waitFor(10, TimeUnit.SECONDS)) {
    program.destroyForcibly();
    program.waitFor(2, TimeUnit.SECONDS);
    return "Java execution timed out after 10 seconds.";
}
            String result = readLimitedOutput(outputFile);

            if (program.exitValue() != 0) {
                return "Execution error:\n" + result;
            }

            if (result.isBlank()) {
                return "Code executed successfully. No output.";
            }

            return result;

        } catch (Exception exception) {
            return "Java execution error: " + exception.getMessage();

        } finally {
            if (tempDirectory != null) {
                deleteTemporaryDirectory(tempDirectory);
            }
        }
    }

    private String readLimitedOutput(Path file) throws IOException {

        if (!Files.exists(file)) {
            return "";
        }

        try (var input = Files.newInputStream(file)) {
            byte[] data = input.readNBytes(MAX_OUTPUT_SIZE + 1);

            boolean truncated = data.length > MAX_OUTPUT_SIZE;

            String result = new String(
                    data, 0,
                    Math.min(data.length, MAX_OUTPUT_SIZE),
                    StandardCharsets.UTF_8
            );

            if (truncated) {
                result += "\n[Output truncated: size limit reached]";
            }

            return result;
        }
    }

    private void deleteTemporaryDirectory(Path directory) {
        try (Stream<Path> paths = Files.walk(directory)) {
            paths.sorted(Comparator.reverseOrder())
                    .forEach(path -> {
                        try {
                            Files.deleteIfExists(path);
                        } catch (IOException ignored) {
                            // Continue cleanup.
                        }
                    });
        } catch (IOException ignored) {
            // Cleanup failure.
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
