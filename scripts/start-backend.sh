#!/usr/bin/env bash
# Starts all SkillConnect backend services in the background (macOS / Linux / Git Bash).
#   ./scripts/start-backend.sh        # uses PostgreSQL
#   ./scripts/start-backend.sh --h2   # in-memory database, no PostgreSQL needed
# Logs go to backend/logs/. Stop everything with: ./scripts/stop-backend.sh
set -e
cd "$(dirname "$0")/../backend"

echo "Building the backend (tests skipped)..."
./mvnw -q -B install -DskipTests

PROFILE=""
[ "$1" = "--h2" ] && PROFILE="--spring.profiles.active=h2"
mkdir -p logs

for s in auth-service course-service enrollment-service; do
  echo "Starting $s..."
  nohup java -jar "$s/target/$s-1.0.0.jar" $PROFILE > "logs/$s.log" 2>&1 &
  echo $! > "logs/$s.pid"
done
echo "Starting api-gateway..."
nohup java -jar api-gateway/target/api-gateway-1.0.0.jar > logs/api-gateway.log 2>&1 &
echo $! > logs/api-gateway.pid

echo "API will be ready at http://localhost:8080 in about 20 seconds. Logs: backend/logs/"
