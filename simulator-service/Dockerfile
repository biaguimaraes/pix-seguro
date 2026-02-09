# Multi-stage build for Maven project
FROM maven:3.8.4-openjdk-17-slim AS builder

WORKDIR /app

# Copy parent pom.xml first
COPY pom.xml .

# Copy all service pom.xml files (required for multi-module build)
COPY transaction-service/pom.xml ./transaction-service/
COPY report-service/pom.xml ./report-service/
COPY reputation-service/pom.xml ./reputation-service/
COPY simulator-service/pom.xml ./simulator-service/

# Copy service source code
COPY simulator-service/src ./simulator-service/src

# Copy common directory (contains shared classes)
COPY common ./common

# Build all modules from root (this builds common first, then simulator-service)
WORKDIR /app
RUN mvn clean package -DskipTests -pl simulator-service -am

# Runtime stage
FROM openjdk:17-jdk-slim

WORKDIR /app

# Copy the built jar from builder stage
COPY --from=builder /app/simulator-service/target/simulator-service-1.0.0.jar app.jar

# Expose port
EXPOSE 8084

# Run the application
CMD ["java", "-jar", "app.jar"]
