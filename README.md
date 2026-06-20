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
