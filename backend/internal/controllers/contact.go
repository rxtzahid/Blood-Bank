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

type ContactController struct {
	contactCollection *mongo.Collection
}

func NewContactController(contactCollection *mongo.Collection) *ContactController {
	return &ContactController{
		contactCollection: contactCollection,
	}
}

// CreateContactMessage - নতুন কন্ট্যাক্ট মেসেজ পাঠান
func (cc *ContactController) CreateContactMessage(c *fiber.Ctx) error {
	var req models.ContactInput
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	message := models.ContactMessage{
		ID:        primitive.NewObjectID(),
		Name:      req.Name,
		Email:     req.Email,
		Subject:   req.Subject,
		Message:   req.Message,
		CreatedAt: time.Now(),
	}

	_, err := cc.contactCollection.InsertOne(c.Context(), message)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to send message"})
	}

	return c.Status(201).JSON(fiber.Map{"message": "Message sent successfully"})
}

// GetAllContactMessages - সব কন্ট্যাক্ট মেসেজ দেখুন (Admin only)
func (cc *ContactController) GetAllContactMessages(c *fiber.Ctx) error {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 20)
	skip := (page - 1) * limit

	findOptions := options.Find()
	findOptions.SetSkip(int64(skip))
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "createdAt", Value: -1}})

	cursor, err := cc.contactCollection.Find(c.Context(), bson.M{}, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get messages"})
	}
	defer cursor.Close(c.Context())

	var messages []models.ContactMessage
	if err := cursor.All(c.Context(), &messages); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse messages"})
	}

	total, _ := cc.contactCollection.CountDocuments(c.Context(), bson.M{})

	return c.Status(200).JSON(fiber.Map{
		"messages": messages,
		"total":    total,
		"page":     page,
		"limit":    limit,
	})
}

// DeleteContactMessage - মেসেজ ডিলিট করুন
func (cc *ContactController) DeleteContactMessage(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid message ID"})
	}

	result, err := cc.contactCollection.DeleteOne(c.Context(), bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Message not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Message deleted"})
}
