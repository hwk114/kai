.PHONY: all build clean run run-frontend run-backend restart docker deps deps-frontend deps-backend install help stop

GO ?= go
GOPROXY ?= https://goproxy.cn,direct
VERSION ?= $(shell git describe --tags --always --dirty 2>/dev/null || echo "v0.1.0")
LDFLAGS := -ldflags "-s -w -X main.Version=$(VERSION)"
BINARY := bin/kai-server
PORT := 8080
FRONTEND_PORT := 3000

all: deps frontend backend

deps: deps-backend deps-frontend

deps-backend:
	GOPROXY=$(GOPROXY) $(GO) mod download

deps-frontend:
	cd web && npm install

install: deps

build: backend frontend

backend:
	GOPROXY=$(GOPROXY) $(GO) build $(LDFLAGS) -o $(BINARY) .

frontend:
	cd web && npm run build

stop:
	@pkill -f "kai-web" 2>/dev/null || true
	@pkill -f "vite" 2>/dev/null || true
	@pkill -f "go run" 2>/dev/null || true
	@sleep 1

run: stop deps
	@echo "Starting development servers..."
	@echo "Frontend: http://localhost:$(FRONTEND_PORT)"
	@echo "Backend:  http://localhost:$(PORT)"
	@make -j2 run-frontend run-backend

run-frontend: stop
	cd web && npm run dev

run-backend: stop
	GOPROXY=$(GOPROXY) $(GO) run .

restart: stop run

clean: stop
	rm -rf bin/
	rm -rf web/node_modules/
	rm -rf web/dist/

docker:
	docker build -t kai-web:$(VERSION) .

test:
	GOPROXY=$(GOPROXY) $(GO) test ./... -v

lint:
	GOPROXY=$(GOPROXY) $(GO) vet ./...

fmt:
	$(GO) fmt ./...

help:
	@echo "KAI Web Platform - Makefile"
	@echo ""
	@echo "Usage: make [target]"
	@echo ""
	@echo "Development:"
	@echo "  run              - Start frontend and backend in development mode"
	@echo "  run-frontend     - Start frontend only (port $(FRONTEND_PORT))"
	@echo "  run-backend      - Start backend only (port $(PORT))"
	@echo "  restart          - Stop existing servers and restart"
	@echo "  stop             - Stop running servers"
	@echo ""
	@echo "Build:"
	@echo "  install          - Install all dependencies"
	@echo "  build            - Build frontend and backend"
	@echo "  frontend         - Build frontend only"
	@echo "  backend          - Build backend only"
	@echo ""
	@echo "Utility:"
	@echo "  clean            - Stop servers and clean build artifacts"
	@echo "  test             - Run tests"
	@echo "  lint             - Run linter"
	@echo "  fmt              - Format code"
	@echo "  docker           - Build docker image"
	@echo ""
	@echo "Environment:"
	@echo "  GO               - Go binary (default: go)"
	@echo "  GOPROXY          - Go proxy (default: https://goproxy.cn,direct)"
	@echo "  VERSION          - Version string (default: auto)"
