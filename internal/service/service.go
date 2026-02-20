package service

import (
	"context"

	"github.com/hwk114/kai-operator/sdk"
	"k8s.io/client-go/rest"
	"sigs.k8s.io/controller-runtime/pkg/client"
)

type KaiService struct {
	client *sdk.Client
}

func NewKaiService(config *rest.Config, namespace string) (*KaiService, error) {
	c, err := sdk.NewClient(config, sdk.WithNamespace(namespace))
	if err != nil {
		return nil, err
	}
	return &KaiService{client: c}, nil
}

func NewKaiServiceFromK8s(k8sClient client.Client, namespace string) (*KaiService, error) {
	c, err := sdk.NewClientFromK8s(k8sClient, sdk.WithNamespace(namespace))
	if err != nil {
		return nil, err
	}
	return &KaiService{client: c}, nil
}

func (s *KaiService) SetNamespace(namespace string) {
	s.client.SetNamespace(namespace)
}

func (s *KaiService) GetClient() *sdk.Client {
	return s.client
}

func (s *KaiService) ListAllTasks(ctx context.Context) (*sdk.TaskList, error) {
	return s.client.ListAllTasks(ctx)
}
