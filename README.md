# PolyglotMesh

A Multi-Language Runtime Sandbox using GraalVM.

## Technologies

* Java 17+
* Spring Boot 3
* GraalVM Polyglot
* React
* Monaco Editor
* Python
* JavaScript

## Project Objective

To execute multiple programming languages securely
within a single Java Virtual Machine.

## Developer

Internship Project - Infotact Solutions



\## Development Progress 



\### PolyglotMesh Backend

\- Implemented GraalVM-based code execution service.

\- Added Python and JavaScript language support.

\- Added input validation and code length restrictions.

\- Implemented bounded output and error handling.

\- Restricted host access and file system access.



\### API Development

\- Configured POST /api/execute endpoint.

\- Integrated ExecutionController with ExecutionService.

\- Added request validation.



\### Upcoming Work

\- Connect React frontend with Spring Boot backend.

\- Test code execution from the browser.

\- Improve execution feedback and error handling.

\## Development Update 



\### Frontend Development

PolyglotMesh uses React and Vite for its frontend application.



Frontend technologies:

\- React for component-based UI development.

\- Vite for frontend development and build tooling.

\- JavaScript and CSS for application functionality and styling.



\### Backend Architecture

The backend is developed using Java and Spring Boot.



Main backend components:

\- ExecutionController handles execution API requests.

\- ExecutionService manages code execution.

\- ExecutionValidator validates incoming requests.

\- ExecutionRequest and ExecutionResponse represent API data.



\### Code Execution

The execution service uses GraalVM Polyglot to support Python and JavaScript.



Security and reliability measures include:

\- Input validation.

\- Maximum code length restrictions.

\- Bounded output and error streams.

\- Restricted host access.

\- Disabled file system and native access.



\### Development Roadmap

\- Complete frontend and backend integration.

\- Test the execution API.

\- Improve execution result presentation.

\- Add better error and validation feedback.

\- Perform end-to-end application testing.



