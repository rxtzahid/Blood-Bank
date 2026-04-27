package controllers

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"backend/internal/models"
)

type BloodStockController struct {
	stockCollection *mongo.Collection
}

func NewBloodStockController(stockCollection *mongo.Collection) *BloodStockController {
	return &BloodStockController{
		stockCollection: stockCollection,
	}
}

// InitializeStock - প্রথমবার স্টক তৈরি করুন (ডিফল্ট ভ্যালু)
func (bsc *BloodStockController) InitializeStock(c *fiber.Ctx) error {
	defaultStocks := []models.BloodStock{
		{ID: primitive.NewObjectID(), BloodGroup: "A+", Quantity: 25, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "A-", Quantity: 8, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "B+", Quantity: 20, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "B-", Quantity: 7, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "O+", Quantity: 30, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "O-", Quantity: 10, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "AB+", Quantity: 12, UpdatedAt: time.Now()},
		{ID: primitive.NewObjectID(), BloodGroup: "AB-", Quantity: 3, UpdatedAt: time.Now()},
	}

	for _, stock := range defaultStocks {
		filter := bson.M{"bloodGroup": stock.BloodGroup}
		update := bson.M{"$set": stock}
		opts := options.Update().SetUpsert(true)
		_, err := bsc.stockCollection.UpdateOne(c.Context(), filter, update, opts)
		if err != nil {
			return c.Status(500).JSON(fiber.Map{"error": "Failed to initialize stock"})
		}
	}

	return c.Status(200).JSON(fiber.Map{"message": "Stock initialized successfully"})
}

// GetStock - সব ব্লাড স্টক দেখা
func (bsc *BloodStockController) GetStock(c *fiber.Ctx) error {
	cursor, err := bsc.stockCollection.Find(c.Context(), bson.M{})
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get stock"})
	}
	defer cursor.Close(c.Context())

	var stocks []models.BloodStock
	if err := cursor.All(c.Context(), &stocks); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse stock"})
	}

	// কনভার্ট করে map বানান
	stockMap := make(map[string]int)
	for _, stock := range stocks {
		stockMap[stock.BloodGroup] = stock.Quantity
	}

	return c.Status(200).JSON(stockMap)
}

// UpdateStock - স্টক আপডেট (যোগ/কম)
func (bsc *BloodStockController) UpdateStock(c *fiber.Ctx) error {
	var req models.UpdateStockRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if req.BloodGroup == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Blood group is required"})
	}

	var update bson.M
	switch req.Action {
	case "add":
		update = bson.M{"$inc": bson.M{"quantity": req.Quantity}, "$set": bson.M{"updatedAt": time.Now()}}
	case "remove":
		update = bson.M{"$inc": bson.M{"quantity": -req.Quantity}, "$set": bson.M{"updatedAt": time.Now()}}
	default:
		return c.Status(400).JSON(fiber.Map{"error": "Invalid action. Use 'add' or 'remove'"})
	}

	filter := bson.M{"bloodGroup": req.BloodGroup}

	result, err := bsc.stockCollection.UpdateOne(c.Context(), filter, update)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update stock"})
	}

	if result.MatchedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Blood group not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Stock updated successfully"})
}
