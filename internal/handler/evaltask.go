package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/api/v1alpha1"
	"github.com/hwk114/kai-operator/sdk"
)

type EvalTaskHandler struct {
	client *sdk.EvalTaskClient
}

func NewEvalTaskHandler(client *sdk.EvalTaskClient) *EvalTaskHandler {
	return &EvalTaskHandler{client: client}
}

func (h *EvalTaskHandler) List(c *gin.Context) {
	tasks, err := h.client.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tasks)
}

func (h *EvalTaskHandler) Get(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, task)
}

type CreateEvalTaskRequest struct {
	Name        string                    `json:"name"`
	Namespace   string                    `json:"namespace"`
	OpenCompass *v1alpha1.OpenCompassSpec `json:"opencompass,omitempty"`
	LmEval      *v1alpha1.LmEvalSpec      `json:"lmEval,omitempty"`
	Resources   *v1alpha1.ResourceSpec    `json:"resources,omitempty"`
	Volumes     []v1alpha1.VolumeSpec     `json:"volumes,omitempty"`
	DataSources []v1alpha1.DataSourceSpec `json:"dataSources,omitempty"`
	TTLSeconds  *int32                    `json:"ttlSeconds,omitempty"`
}

func (h *EvalTaskHandler) Create(c *gin.Context) {
	var req CreateEvalTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	builder := sdk.NewEvalTask(req.Name, req.Namespace)

	if req.OpenCompass != nil {
		builder.WithOpenCompass(func(s *v1alpha1.OpenCompassSpec) {
			if req.OpenCompass.Image != "" {
				s.Image = req.OpenCompass.Image
			}
		})
	}
	if req.LmEval != nil {
		builder.WithLmEval(func(s *v1alpha1.LmEvalSpec) {
			if req.LmEval.Image != "" {
				s.Image = req.LmEval.Image
			}
			if req.LmEval.ModelPath != "" {
				s.ModelPath = req.LmEval.ModelPath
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

func (h *EvalTaskHandler) Delete(c *gin.Context) {
	name := c.Param("name")
	if err := h.client.Delete(c.Request.Context(), name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *EvalTaskHandler) GetStatus(c *gin.Context) {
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
