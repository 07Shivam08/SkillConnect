# Builds and runs the enrollment-service.
# Build context must be the backend/ folder, e.g. from the repo root:
#   docker build -f backend/enrollment-service/Dockerfile backend
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY . .
RUN mvn -B -q -pl enrollment-service -am package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /build/enrollment-service/target/enrollment-service-1.0.0.jar app.jar
# Tuned for small free-tier containers (512 MB RAM)
ENV JAVA_OPTS="-XX:MaxRAMPercentage=65 -XX:+UseSerialGC -Xss512k -XX:TieredStopAtLevel=1 -XX:ReservedCodeCacheSize=64m"
EXPOSE 8080
# Cloud hosts pass the port to listen on in $PORT
CMD ["sh", "-c", "exec java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar app.jar"]
