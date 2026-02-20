FROM golang:1.24-alpine AS builder

ARG GOPROXY=https://goproxy.cn,direct
ENV GOPROXY=${GOPROXY}

WORKDIR /app

COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ ./
RUN go build -o /kai-server .

FROM node:20-alpine AS frontend-builder

WORKDIR /app/web

COPY web/package*.json ./
RUN npm install

COPY web/ ./
RUN npm run build

FROM alpine:latest

RUN apk --no-cache add ca-certificates tzdata

WORKDIR /app

COPY --from=builder /kai-server /app/kai-server
COPY --from=frontend-builder /app/web/dist /app/web

EXPOSE 8080

ENV SERVER_PORT=8080
ENV KUBE_NAMESPACE=default
ENV ALLOWED_ORIGINS=*

CMD ["/app/kai-server"]
