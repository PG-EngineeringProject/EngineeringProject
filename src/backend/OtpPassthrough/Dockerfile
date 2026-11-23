FROM eclipse-temurin:25-jdk-alpine AS builder
WORKDIR /build

COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src ./src
RUN ./mvnw clean package -DskipTests

FROM eclipse-temurin:25-jre-noble
WORKDIR /app

COPY --from=builder /build/target/*.jar app.jar

EXPOSE 8080
HEALTHCHECK --interval=5s --timeout=3s CMD curl -f http://localhost:8080/api/health || exit 1
ENTRYPOINT ["java", "-jar", "/app/app.jar"]