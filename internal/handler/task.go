package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/sdk"
)

type TaskHandler struct {
	svc *sdk.Client
}

func NewTaskHandler(svc *sdk.Client) *TaskHandler {
	return &TaskHandler{svc: svc}
}

func (h *TaskHandler) ListAll(c *gin.Context) {
	tasks, err := h.svc.ListAllTasks(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"devTasks":       tasks.DevTasks,
		"inferenceTasks": tasks.InferenceTasks,
		"trainTasks":     tasks.TrainTasks,
		"fineTuneTasks":  tasks.FineTuneTasks,
		"evalTasks":      tasks.EvalTasks,
	})
}
