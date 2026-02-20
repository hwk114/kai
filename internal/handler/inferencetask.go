package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/api/v1alpha1"
	"github.com/hwk114/kai-operator/sdk"
)

type InferenceTaskHandler struct {
	client *sdk.InferenceTaskClient
}

func NewInferenceTaskHandler(client *sdk.InferenceTaskClient) *InferenceTaskHandler {
	return &InferenceTaskHandler{client: client}
}

func (h *InferenceTaskHandler) List(c *gin.Context) {
	tasks, err := h.client.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tasks)
}

func (h *InferenceTaskHandler) Get(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, task)
}

type CreateInferenceTaskRequest struct {
	Name        string                    `json:"name"`
	Namespace   string                    `json:"namespace"`
	Model       string                    `json:"model,omitempty"`
	Engine      string                    `json:"engine,omitempty"`
	HFMirror    string                    `json:"hfMirror,omitempty"`
	VLLM        *v1alpha1.VLLMSpec        `json:"vllm,omitempty"`
	LlamaCpp    *v1alpha1.LlamaCppSpec    `json:"llamaCpp,omitempty"`
	TGI         *v1alpha1.TGISpec         `json:"tgi,omitempty"`
	Resources   *v1alpha1.ResourceSpec    `json:"resources,omitempty"`
	Volumes     []v1alpha1.VolumeSpec     `json:"volumes,omitempty"`
	DataSources []v1alpha1.DataSourceSpec `json:"dataSources,omitempty"`
	TTLSeconds  *int32                    `json:"ttlSeconds,omitempty"`
}

func (h *InferenceTaskHandler) Create(c *gin.Context) {
	var req CreateInferenceTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	builder := sdk.NewInferenceTask(req.Name, req.Namespace)

	if req.VLLM != nil {
		builder.WithVLLM(req.Model, func(s *v1alpha1.VLLMSpec) {
			if req.VLLM.Image != "" {
				s.Image = req.VLLM.Image
			}
			if req.VLLM.ModelPath != "" {
				s.ModelPath = req.VLLM.ModelPath
			}
			if req.VLLM.ModelName != "" {
				s.ModelName = req.VLLM.ModelName
			}
		})
	}
	if req.LlamaCpp != nil {
		builder.WithLlamaCpp(req.Model, func(s *v1alpha1.LlamaCppSpec) {
			if req.LlamaCpp.Image != "" {
				s.Image = req.LlamaCpp.Image
			}
			if req.LlamaCpp.ModelPath != "" {
				s.ModelPath = req.LlamaCpp.ModelPath
			}
		})
	}
	if req.TGI != nil {
		builder.WithTGI(req.Model, func(s *v1alpha1.TGISpec) {
			if req.TGI.Image != "" {
				s.Image = req.TGI.Image
			}
			if req.TGI.ModelPath != "" {
				s.ModelPath = req.TGI.ModelPath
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

func (h *InferenceTaskHandler) Delete(c *gin.Context) {
	name := c.Param("name")
	if err := h.client.Delete(c.Request.Context(), name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *InferenceTaskHandler) GetStatus(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"phase":       task.Status.Phase,
		"message":     task.Status.Message,
		"podName":     task.Status.PodName,
		"serviceURL":  task.Status.ServiceURL,
		"externalURL": task.Status.ExternalURL,
	})
}
