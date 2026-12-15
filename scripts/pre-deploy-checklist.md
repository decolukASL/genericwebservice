# Pre-Deploy Checklist

## Build and Runtime
- Java 21 is installed and active.
- Maven is installed and available on PATH.
- Node/NPM access is available (frontend build step uses frontend-maven-plugin).

## Application Configuration
- Backend datasource URL, username, and password are set for target environment.
- SQL Server driver availability is confirmed in deployment runtime.
- JWT secret and JWT expiration are set to production-safe values.
- CORS policy is set for production frontend origin(s).

## Security and Secrets
- No development credentials in application.yml.
- Secrets are provided from environment or secure vault.
- Logging level is not set to verbose debug in production.

## Database Readiness
- Required tables and stored procedures exist in target database.
- Stored procedure permissions are granted to application DB user.
- Migration scripts (if any) were applied.

## Artifact Validation
- Backend WAR exists: target/GenericWebService-0.0.1-SNAPSHOT.war
- Frontend WAR exists: src/Frontend/sysweb/target/sysweb.war
- WAR timestamps match current build.

## Deploy Validation
- App server receives GenericWebService.war and sysweb.war.
- Deployment logs show success without errors.
- Health endpoint responds: /api/health
- Login flow works.
- Main workflows (Payroll, Payment, Invoice, Report, Settings) are smoke-tested.
