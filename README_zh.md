# KAI Web Platform

KAI Web Platform is a web management interface for [kai-operator](https://github.com/hwk114/kai-operator), providing a user-friendly way to manage AI/ML workloads.

## Features

- **DevTask**: Development environment management (CodeServer, Jupyter, noVNC)
- **InferenceTask**: Model inference services (VLLM, LlamaCpp, TGI)
- **TrainTask**: Model training tasks (PyTorch, TensorFlow)
- **FineTuneTask**: Model fine-tuning tasks (LoRA, LlamaFactory)
- **EvalTask**: Model evaluation tasks (OpenCompass, LM-Eval)

## Tech Stack

### Backend
- Go 1.24+
- Gin Web Framework
- kai-operator SDK

### Frontend
- React 18
- TypeScript
- Vite
- Ant Design

## Project Structure

```
kai/
├── main.go                   # Backend entry point
├── go.mod                    # Go dependencies
├── go.sum                    # Go dependency checksums
├── internal/                 # Internal packages
│   ├── config/               # Configuration
│   ├── handler/              # HTTP handlers
│   ├── router/               # Router
│   └── service/              # Business logic
├── web/                      # Frontend code
│   ├── src/
│   │   ├── api/              # API interfaces
│   │   ├── components/       # Components
│   │   ├── hooks/            # React hooks
│   │   ├── pages/            # Pages
│   │   └── types/            # Type definitions
│   ├── package.json
│   └── vite.config.ts
├── Makefile                  # Build scripts
├── Dockerfile                # Docker build file
├── README.md
└── README_zh.md             # Chinese version
```

## Quick Start

### Prerequisites

- Go 1.24+
- Node.js 18+
- Kubernetes cluster (with kai-operator deployed)

### Local Development

```bash
# Install dependencies and start dev server
make dev
```

Or run separately:

```bash
# Backend (port 8080)
go run .

# Frontend (port 3000, proxies to backend)
cd web && npm install && npm run dev
```

### Build

```bash
# Build both frontend and backend
make all

# Build backend only
make backend

# Build frontend only
make frontend
```

### Docker Build

```bash
make docker
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| SERVER_PORT | Server port | 8080 |
| KUBE_NAMESPACE | Kubernetes namespace | default |
| ALLOWED_ORIGINS | CORS allowed origins | http://localhost:3000 |

## API Endpoints

### Task List
```
GET /api/v1/tasks
```

### DevTask
```
GET    /api/v1/devtasks
GET    /api/v1/devtasks/:name
POST   /api/v1/devtasks
DELETE /api/v1/devtasks/:name
GET    /api/v1/devtasks/:name/status
```

### InferenceTask
```
GET    /api/v1/inferencetasks
GET    /api/v1/inferencetasks/:name
POST   /api/v1/inferencetasks
DELETE /api/v1/inferencetasks/:name
GET    /api/v1/inferencetasks/:name/status
```

### TrainTask
```
GET    /api/v1/traintasks
GET    /api/v1/traintasks/:name
POST   /api/v1/traintasks
DELETE /api/v1/traintasks/:name
GET    /api/v1/traintasks/:name/status
```

### FineTuneTask
```
GET    /api/v1/finetunetasks
GET    /api/v1/finetunetasks/:name
POST   /api/v1/finetunetasks
DELETE /api/v1/finetunetasks/:name
GET    /api/v1/finetunetasks/:name/status
```

### EvalTask
```
GET    /api/v1/evaltasks
GET    /api/v1/evaltasks/:name
POST   /api/v1/evaltasks
DELETE /api/v1/evaltasks/:name
GET    /api/v1/evaltasks/:name/status
```

## Deployment

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: kai-web
spec:
  replicas: 1
  selector:
    matchLabels:
      app: kai-web
  template:
    metadata:
      labels:
        app: kai-web
    spec:
      containers:
      - name: kai-web
        image: kai-web:latest
        ports:
        - containerPort: 8080
        env:
        - name: KUBE_NAMESPACE
          valueFrom:
            fieldRef:
              fieldPath: metadata.namespace
---
apiVersion: v1
kind: Service
metadata:
  name: kai-web
spec:
  selector:
    app: kai-web
  ports:
  - port: 80
    targetPort: 8080
```

## License

Copyright 2026.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
