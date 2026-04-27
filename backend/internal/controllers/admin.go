package controllers

import (
	"github.com/gofiber/fiber/v2"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo/options"

	"backend/internal/models"
)

// GetAllUsers - সব ইউজার দেখুন (Admin only)
func (ac *AuthController) GetAllUsers(c *fiber.Ctx) error {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 20)
	skip := (page - 1) * limit

	findOptions := options.Find()
	findOptions.SetSkip(int64(skip))
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "registeredAt", Value: -1}})

	// পাসওয়ার্ড বাদ দিয়ে সব ফিল্ড আনুন
	projection := bson.M{"password": 0}
	findOptions.SetProjection(projection) // এই লাইনটি যোগ করুন

	cursor, err := ac.userCollection.Find(c.Context(), bson.M{}, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get users"})
	}
	defer cursor.Close(c.Context())

	var users []models.User
	if err := cursor.All(c.Context(), &users); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse users"})
	}

	total, _ := ac.userCollection.CountDocuments(c.Context(), bson.M{})

	return c.Status(200).JSON(fiber.Map{
		"users": users,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// DeleteUser - ইউজার ডিলিট করুন (Admin only)
func (ac *AuthController) DeleteUser(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid user ID"})
	}

	// Check if user is admin (অ্যাডমিন ডিলিট করা যাবে না)
	var user models.User
	err = ac.userCollection.FindOne(c.Context(), bson.M{"_id": objID}).Decode(&user)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "User not found"})
	}

	if user.IsAdmin {
		return c.Status(403).JSON(fiber.Map{"error": "Cannot delete admin user"})
	}

	result, err := ac.userCollection.DeleteOne(c.Context(), bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "User not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "User deleted successfully"})
}
