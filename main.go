package main

import (
	"log"

	"github.com/hwk114/kai-operator/sdk"
	"github.com/hwk114/kai-web/internal/config"
	"github.com/hwk114/kai-web/internal/router"
	"k8s.io/client-go/rest"
	"k8s.io/client-go/tools/clientcmd"
)

var Version = "dev"

func main() {
	cfg := config.Load()

	kubeConfig, err := getKubeConfig()
	if err != nil {
		log.Fatalf("Failed to get kubeconfig: %v", err)
	}

	kaiClient, err := sdk.NewClient(kubeConfig, sdk.WithNamespace(cfg.KubeNamespace))
	if err != nil {
		log.Fatalf("Failed to create kai client: %v", err)
	}

	r := router.NewRouter(cfg, kaiClient)

	log.Printf("KAI Web Server %s starting on port %s", Version, cfg.ServerPort)
	if err := r.Run(":" + cfg.ServerPort); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}

func getKubeConfig() (*rest.Config, error) {
	config, err := rest.InClusterConfig()
	if err == nil {
		return config, nil
	}

	loadingRules := clientcmd.NewDefaultClientConfigLoadingRules()
	configOverrides := &clientcmd.ConfigOverrides{}
	return clientcmd.NewNonInteractiveDeferredLoadingClientConfig(loadingRules, configOverrides).ClientConfig()
}
