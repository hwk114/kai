package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/api/v1alpha1"
	"github.com/hwk114/kai-operator/sdk"
)

type FineTuneTaskHandler struct {
	client *sdk.FineTuneTaskClient
}

func NewFineTuneTaskHandler(client *sdk.FineTuneTaskClient) *FineTuneTaskHandler {
	return &FineTuneTaskHandler{client: client}
}

func (h *FineTuneTaskHandler) List(c *gin.Context) {
	tasks, err := h.client.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tasks)
}

func (h *FineTuneTaskHandler) Get(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, task)
}

type CreateFineTuneTaskRequest struct {
	Name         string                     `json:"name"`
	Namespace    string                     `json:"namespace"`
	LoRA         *v1alpha1.LoRASpec         `json:"lora,omitempty"`
	LlamaFactory *v1alpha1.LlamaFactorySpec `json:"llamafactory,omitempty"`
	Resources    *v1alpha1.ResourceSpec     `json:"resources,omitempty"`
	Volumes      []v1alpha1.VolumeSpec      `json:"volumes,omitempty"`
	DataSources  []v1alpha1.DataSourceSpec  `json:"dataSources,omitempty"`
	TTLSeconds   *int32                     `json:"ttlSeconds,omitempty"`
}

func (h *FineTuneTaskHandler) Create(c *gin.Context) {
	var req CreateFineTuneTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	builder := sdk.NewFineTuneTask(req.Name, req.Namespace)

	if req.LoRA != nil {
		modelPath := ""
		if req.LoRA.ModelPath != "" {
			modelPath = req.LoRA.ModelPath
		}
		builder.WithLoRA(modelPath, func(s *v1alpha1.LoRASpec) {
			if req.LoRA.Image != "" {
				s.Image = req.LoRA.Image
			}
			if req.LoRA.ModelPath != "" {
				s.ModelPath = req.LoRA.ModelPath
			}
			if req.LoRA.TrainData != "" {
				s.TrainData = req.LoRA.TrainData
			}
			if req.LoRA.OutputDir != "" {
				s.OutputDir = req.LoRA.OutputDir
			}
		})
	}
	if req.LlamaFactory != nil {
		modelPath := ""
		if req.LlamaFactory.ModelPath != "" {
			modelPath = req.LlamaFactory.ModelPath
		}
		builder.WithLlamaFactory(modelPath, func(s *v1alpha1.LlamaFactorySpec) {
			if req.LlamaFactory.Image != "" {
				s.Image = req.LlamaFactory.Image
			}
			if req.LlamaFactory.ModelPath != "" {
				s.ModelPath = req.LlamaFactory.ModelPath
			}
			if req.LlamaFactory.TrainData != "" {
				s.TrainData = req.LlamaFactory.TrainData
			}
			if req.LlamaFactory.OutputDir != "" {
				s.OutputDir = req.LlamaFactory.OutputDir
			}
		})
	}
	if req.Resources != nil {
		builder.WithResources(req.Resources.CPU, req.Resources.Memory, req.Resources.GPU)
	}
	if req.TTLSeconds != nil {
		builder.WithTTL(*req.TTLSeconds)
	}

	task := builder.Build()
	if err := h.client.Create(c.Request.Context(), task); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, task)
}

func (h *FineTuneTaskHandler) Delete(c *gin.Context) {
	name := c.Param("name")
	if err := h.client.Delete(c.Request.Context(), name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *FineTuneTaskHandler) GetStatus(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"phase":   task.Status.Phase,
		"message": task.Status.Message,
		"podName": task.Status.PodName,
	})
}
