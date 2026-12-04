FROM astral/uv:0.13-python3.12-trixie AS ml-model

RUN uv tool install huggingface-hub
RUN hf download KedarPanchal/csce-331-team-12-project-3-restock-predictor restock_predictor.onnx --local-dir /dist

FROM maven:3.10-eclipse-temurin-17-noble AS build

WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jdk-jammy AS runtime
WORKDIR /app
COPY --from=ml-model /dist/restock_predictor.onnx restock_predictor.onnx
COPY --from=build /app/target/*.jar app.jar

ENTRYPOINT ["java", "-DmodelPath=restock_predictor.onnx", "-jar", "app.jar"]

