package router

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/hwk114/kai-operator/sdk"
	"github.com/hwk114/kai-web/internal/config"
	"github.com/hwk114/kai-web/internal/handler"
	"strings"
)

func NewRouter(cfg *config.Config, kaiClient *sdk.Client) *gin.Engine {
	r := gin.Default()

	origins := strings.Split(cfg.AllowedOrigins, ",")
	r.Use(cors.New(cors.Config{
		AllowOrigins:     origins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	registerAPIRoutes(r, kaiClient)
	registerStaticRoutes(r)

	return r
}

func registerAPIRoutes(r *gin.Engine, kaiClient *sdk.Client) {
	api := r.Group("/api/v1")
	{
		taskHandler := handler.NewTaskHandler(kaiClient)
		api.GET("/tasks", taskHandler.ListAll)

		registerDevTaskRoutes(api, kaiClient.DevTask)
		registerInferenceTaskRoutes(api, kaiClient.InferenceTask)
		registerTrainTaskRoutes(api, kaiClient.TrainTask)
		registerFineTuneTaskRoutes(api, kaiClient.FineTuneTask)
		registerEvalTaskRoutes(api, kaiClient.EvalTask)
	}
}

func registerDevTaskRoutes(rg *gin.RouterGroup, client *sdk.DevTaskClient) {
	h := handler.NewDevTaskHandler(client)
	rg.GET("/devtasks", h.List)
	rg.GET("/devtasks/:name", h.Get)
	rg.POST("/devtasks", h.Create)
	rg.DELETE("/devtasks/:name", h.Delete)
	rg.GET("/devtasks/:name/status", h.GetStatus)
}

func registerInferenceTaskRoutes(rg *gin.RouterGroup, client *sdk.InferenceTaskClient) {
	h := handler.NewInferenceTaskHandler(client)
	rg.GET("/inferencetasks", h.List)
	rg.GET("/inferencetasks/:name", h.Get)
	rg.POST("/inferencetasks", h.Create)
	rg.DELETE("/inferencetasks/:name", h.Delete)
	rg.GET("/inferencetasks/:name/status", h.GetStatus)
}

func registerTrainTaskRoutes(rg *gin.RouterGroup, client *sdk.TrainTaskClient) {
	h := handler.NewTrainTaskHandler(client)
	rg.GET("/traintasks", h.List)
	rg.GET("/traintasks/:name", h.Get)
	rg.POST("/traintasks", h.Create)
	rg.DELETE("/traintasks/:name", h.Delete)
	rg.GET("/traintasks/:name/status", h.GetStatus)
}

func registerFineTuneTaskRoutes(rg *gin.RouterGroup, client *sdk.FineTuneTaskClient) {
	h := handler.NewFineTuneTaskHandler(client)
	rg.GET("/finetunetasks", h.List)
	rg.GET("/finetunetasks/:name", h.Get)
	rg.POST("/finetunetasks", h.Create)
	rg.DELETE("/finetunetasks/:name", h.Delete)
	rg.GET("/finetunetasks/:name/status", h.GetStatus)
}

func registerEvalTaskRoutes(rg *gin.RouterGroup, client *sdk.EvalTaskClient) {
	h := handler.NewEvalTaskHandler(client)
	rg.GET("/evaltasks", h.List)
	rg.GET("/evaltasks/:name", h.Get)
	rg.POST("/evaltasks", h.Create)
	rg.DELETE("/evaltasks/:name", h.Delete)
	rg.GET("/evaltasks/:name/status", h.GetStatus)
}

func registerStaticRoutes(r *gin.Engine) {
	r.Static("/assets", "./web/assets")
	r.NoRoute(func(c *gin.Context) {
		c.File("./web/index.html")
	})
}
