package config

import (
	"os"
)

type Config struct {
	ServerPort     string
	KubeNamespace  string
	AllowedOrigins string
}

func Load() *Config {
	return &Config{
		ServerPort:     getEnv("SERVER_PORT", "8080"),
		KubeNamespace:  getEnv("KUBE_NAMESPACE", "default"),
		AllowedOrigins: getEnv("ALLOWED_ORIGINS", "http://localhost:3000"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
