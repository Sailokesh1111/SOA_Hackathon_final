# SOA Restaurant Management System (`SOA PROJECT 3.1(02)`)

Restaurant Management System built with Spring Boot Microservices, Eureka Service Discovery, Spring Cloud API Gateway, JWT Security, PostgreSQL, and React.

## Architecture
- `eureka-server` (Port `8761`): Netflix Eureka Service Registry
- `api-gateway` (Port `8080`): Spring Cloud Gateway with JWT Authentication & RBAC Filter + Unified Swagger UI
- `rs1` (Port `8081`): User & Authentication Service (`user-service`)
- `rs2` (Port `8082`): Menu Management Service (`menu-service`)
- `rs3` (Port `8083`): Order & Kitchen Execution Service (`order-service`)
- `frontend` (Port `5173`): React + Vite Frontend

## Team Responsibilities (3 Members)

| Member | Primary Modules | Responsibilities | Feature Branch |
|--------|-----------------|------------------|----------------|
| **Member 1** *(Replace with Name / @github)* | `eureka-server`, `api-gateway`, `rs1` | Service Registry, API Gateway routing, JWT validation & RBAC filter, User & Authentication microservice (`rs1`) | `feature/gateway-rs1-auth` |
| **Member 2** *(Replace with Name / @github)* | `rs2`, `postman` | Menu Catalog microservice (`rs2`), availability management, PostgreSQL schema, Postman test collection | `feature/rs2-menu-service` |
| **Member 3** *(Replace with Name / @github)* | `rs3`, `frontend` | Order & Kitchen Execution microservice (`rs3`), OpenFeign client integration with `rs2`, React + Vite frontend (`frontend`) | `feature/rs3-order-frontend` |

## Branching & Git Workflow
- `main`: Protected integration branch (always buildable via `.\mvnw.bat package`).
- `develop`: Active integration branch where reviewed feature PRs are merged before releasing to `main`.
- `feature/*`: Individual member branches (`feature/gateway-rs1-auth`, `feature/rs2-menu-service`, `feature/rs3-order-frontend`) merged via Pull Requests with peer review.

## Quick Start
1. Ensure PostgreSQL is running on `localhost:5432` with database `restaurant_db` (`postgres` / `root`).
2. Run `run-all-backend.bat` (or start services in STS: `eureka-server` -> `rs1` -> `rs2` -> `rs3` -> `api-gateway`).
3. Install frontend packages once with `npm run install:all`, then run `start-frontend.bat`.
4. Open Frontend: `http://localhost:5173`
5. Open Swagger UI: `http://localhost:8080/swagger-ui.html`
6. Open Eureka Dashboard: `http://localhost:8761`
