package routes

import (
	"log"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/mongo"

	"backend/internal/controllers"
	"backend/internal/middleware"
)

func SetupRoutes(
	app *fiber.App,
	userCollection *mongo.Collection,
	donorCollection *mongo.Collection,
	bloodStockCollection *mongo.Collection,
	bloodRequestCollection *mongo.Collection,
	contactCollection *mongo.Collection,
	bloodReceivedCollection *mongo.Collection,
) {
	// Controllers
	authController := controllers.NewAuthController(userCollection)
	donorController := controllers.NewDonorController(donorCollection)
	bloodStockController := controllers.NewBloodStockController(bloodStockCollection)
	bloodRequestController := controllers.NewBloodRequestController(bloodRequestCollection)
	contactController := controllers.NewContactController(contactCollection)
	bloodReceivedController := controllers.NewBloodReceivedController(bloodReceivedCollection)

	api := app.Group("/api")

	// ==================== PUBLIC ROUTES ====================
	// Health check
	api.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok", "message": "Blood Bank API is running"})
	})

	// Auth routes
	api.Post("/auth/register", authController.Register)
	api.Post("/auth/login", authController.Login)

	// ==================== PROTECTED ROUTES (JWT Required) ====================
	protected := api.Group("/", middleware.AuthMiddleware())
	{
		// User routes
		protected.Get("/me", authController.GetMe)

		// Donor routes
		protected.Post("/donors", donorController.CreateDonor)
		protected.Get("/donors", donorController.GetAllDonors)
		protected.Get("/donors/search", donorController.SearchDonors)
		protected.Get("/donors/:id", donorController.GetDonorByID)
		protected.Delete("/donors/:id", donorController.DeleteDonor)
		protected.Put("/donors/:id/available", donorController.UpdateDonorAvailability)

		// Blood Request routes
		protected.Post("/blood-requests", bloodRequestController.CreateBloodRequest)
		protected.Get("/blood-requests", bloodRequestController.GetAllBloodRequests)
		protected.Get("/blood-requests/my", bloodRequestController.GetMyBloodRequests)
		protected.Put("/blood-requests/:id/status", bloodRequestController.UpdateRequestStatus)
		protected.Delete("/blood-requests/:id", bloodRequestController.DeleteBloodRequest)

		// Contact routes
		protected.Post("/contacts", contactController.CreateContactMessage)
		protected.Get("/contacts", contactController.GetAllContactMessages)
		protected.Delete("/contacts/:id", contactController.DeleteContactMessage)

		// Blood Received routes
		protected.Post("/blood-received", bloodReceivedController.CreateBloodReceived)
		protected.Get("/blood-received", bloodReceivedController.GetAllBloodReceived)
		protected.Get("/blood-received/stats", bloodReceivedController.GetBloodReceivedStats)

		// ==================== ADMIN ONLY ROUTES ====================
		admin := protected.Group("/admin", middleware.AdminMiddleware())
		{
			// Blood Stock routes (Admin only)
			admin.Get("/blood-stock", bloodStockController.GetStock)
			admin.Put("/blood-stock", bloodStockController.UpdateStock)
			admin.Post("/blood-stock/init", bloodStockController.InitializeStock)

			// User management (Admin only)
			admin.Get("/users", authController.GetAllUsers)
			admin.Delete("/users/:id", authController.DeleteUser)

			// Donor management (Admin only - full access)
			admin.Put("/donors/:id", donorController.UpdateDonor)

			// Blood Request management (Admin only)
			admin.Put("/blood-requests/:id/assign", bloodRequestController.AssignRequestToDonor)
		}
	}

	log.Println("✅ All routes configured")
}
