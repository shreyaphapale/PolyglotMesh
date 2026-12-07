# PolyglotMesh - API Testing Report

## Objective
To test the execution request validation API.

## API Details
- Method: POST
- Endpoint: /api/execution/validate
- Port: 8080
- Content-Type: application/json

## Test Cases

| Test ID | Test Input | Expected Result |
|---|---|---|
| TC01 | Valid Python code | Execution request is valid |
| TC02 | Empty language | Programming language is required |
| TC03 | Empty source code | Source code cannot be empty |
| TC04 | Null request | Execution request cannot be null |

## Testing Tool
PowerShell Invoke-RestMethod.

## Current Implementation
The API validates the request body, programming language and source code.

## Limitations
Actual code execution using GraalVM is not implemented yet.

## Conclusion
The validation controller has been implemented and the Maven build completed successfully. Individual API test results will be recorded separately.
