package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/api/v1alpha1"
	"github.com/hwk114/kai-operator/sdk"
)

type TrainTaskHandler struct {
	client *sdk.TrainTaskClient
}

func NewTrainTaskHandler(client *sdk.TrainTaskClient) *TrainTaskHandler {
	return &TrainTaskHandler{client: client}
}

func (h *TrainTaskHandler) List(c *gin.Context) {
	tasks, err := h.client.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tasks)
}

func (h *TrainTaskHandler) Get(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, task)
}

type CreateTrainTaskRequest struct {
	Name        string                    `json:"name"`
	Namespace   string                    `json:"namespace"`
	PyTorch     *v1alpha1.PyTorchSpec     `json:"pytorch,omitempty"`
	TensorFlow  *v1alpha1.TensorFlowSpec  `json:"tensorflow,omitempty"`
	Resources   *v1alpha1.ResourceSpec    `json:"resources,omitempty"`
	Volumes     []v1alpha1.VolumeSpec     `json:"volumes,omitempty"`
	DataSources []v1alpha1.DataSourceSpec `json:"dataSources,omitempty"`
	TTLSeconds  *int32                    `json:"ttlSeconds,omitempty"`
}

func (h *TrainTaskHandler) Create(c *gin.Context) {
	var req CreateTrainTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	builder := sdk.NewTrainTask(req.Name, req.Namespace)

	if req.PyTorch != nil {
		script := ""
		if req.PyTorch.ScriptPath != "" {
			script = req.PyTorch.ScriptPath
		}
		builder.WithPyTorch(script, func(s *v1alpha1.PyTorchSpec) {
			if req.PyTorch.Image != "" {
				s.Image = req.PyTorch.Image
			}
			if req.PyTorch.ScriptPath != "" {
				s.ScriptPath = req.PyTorch.ScriptPath
			}
		})
	}
	if req.TensorFlow != nil {
		script := ""
		if req.TensorFlow.ScriptPath != "" {
			script = req.TensorFlow.ScriptPath
		}
		builder.WithTensorFlow(script, func(s *v1alpha1.TensorFlowSpec) {
			if req.TensorFlow.Image != "" {
				s.Image = req.TensorFlow.Image
			}
			if req.TensorFlow.ScriptPath != "" {
				s.ScriptPath = req.TensorFlow.ScriptPath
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

func (h *TrainTaskHandler) Delete(c *gin.Context) {
	name := c.Param("name")
	if err := h.client.Delete(c.Request.Context(), name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *TrainTaskHandler) GetStatus(c *gin.Context) {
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
