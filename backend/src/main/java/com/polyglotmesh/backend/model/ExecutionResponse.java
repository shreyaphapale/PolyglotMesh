package com.polyglotmesh.backend.model;

public class ExecutionResponse {

    private String output;
    private String error;
    private boolean success;
    private long executionTimeMs;

    public ExecutionResponse() {
    }

    public ExecutionResponse(String output, String error, boolean success,
                             long executionTimeMs) {
        this.output = output;
        this.error = error;
        this.success = success;
        this.executionTimeMs = executionTimeMs;
    }

    public String getOutput() {
        return output;
    }

    public String getError() {
        return error;
    }

    public boolean isSuccess() {
        return success;
    }

    public long getExecutionTimeMs() {
        return executionTimeMs;
    }
}
