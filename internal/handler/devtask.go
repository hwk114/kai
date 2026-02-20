package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/api/v1alpha1"
	"github.com/hwk114/kai-operator/sdk"
)

type DevTaskHandler struct {
	client *sdk.DevTaskClient
}

func NewDevTaskHandler(client *sdk.DevTaskClient) *DevTaskHandler {
	return &DevTaskHandler{client: client}
}

func (h *DevTaskHandler) List(c *gin.Context) {
	tasks, err := h.client.List(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, tasks)
}

func (h *DevTaskHandler) Get(c *gin.Context) {
	name := c.Param("name")
	task, err := h.client.Get(c.Request.Context(), name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, task)
}

type CreateDevTaskRequest struct {
	Name        string                    `json:"name"`
	Namespace   string                    `json:"namespace"`
	CodeServer  *v1alpha1.CodeServerSpec  `json:"codeserver,omitempty"`
	Jupyter     *v1alpha1.JupyterSpec     `json:"jupyter,omitempty"`
	NoVNC       *v1alpha1.NoVNCSpec       `json:"novnc,omitempty"`
	Resources   *v1alpha1.ResourceSpec    `json:"resources,omitempty"`
	Volumes     []v1alpha1.VolumeSpec     `json:"volumes,omitempty"`
	DataSources []v1alpha1.DataSourceSpec `json:"dataSources,omitempty"`
	TTLSeconds  *int32                    `json:"ttlSeconds,omitempty"`
}

func (h *DevTaskHandler) Create(c *gin.Context) {
	var req CreateDevTaskRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	builder := sdk.NewDevTask(req.Name, req.Namespace)

	if req.CodeServer != nil {
		builder.WithCodeServer(req.CodeServer.Image)
	}
	if req.Jupyter != nil {
		builder.WithJupyter(req.Jupyter.Image)
	}
	if req.NoVNC != nil {
		builder.WithNoVNC(req.NoVNC.Image)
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

func (h *DevTaskHandler) Delete(c *gin.Context) {
	name := c.Param("name")
	if err := h.client.Delete(c.Request.Context(), name); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *DevTaskHandler) GetStatus(c *gin.Context) {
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
