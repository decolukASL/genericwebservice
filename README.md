# GenericWebService

Spring Boot WAR-based Java 21 webservice scaffold with:
- Package namespace: `genericwebservice`
- JWT authentication skeleton
- Generic request envelope endpoint (`FUNC_*` contract)
- Stored procedure service template (JDBC)
- Integration placeholders (CLO, IAM Smart, FITS SMM)
- Validation and global error handler

## Run

```bash
mvn spring-boot:run
```

## Local Dev Quick Start (Windows)

Start backend and frontend together:

```powershell
.\scripts\start-dev.ps1 -ForceRestart
```

Stop both services:

```powershell
.\scripts\stop-dev.ps1
```

Notes:
- The start script uses project-local Maven at `.maven\apache-maven-3.9.6`.
- JDK 21 is required.
- Frontend runs at `http://localhost:3000` and backend runs at `http://localhost:3002`.

## Build

```bash
mvn clean package
```

## Sample APIs

- `GET /api/health`
- `POST /api/auth/login`
- `POST /api/generic/execute`

## Notes

- Replace JWT secret and demo auth values in `application.yml` before production use.
- `GenericProcedureService` is a template; wire your actual stored procedure names and payload contracts.
