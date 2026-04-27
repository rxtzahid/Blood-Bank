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

type BloodRequestController struct {
	requestCollection *mongo.Collection
	donorCollection   *mongo.Collection
}

func NewBloodRequestController(requestCollection *mongo.Collection) *BloodRequestController {
	return &BloodRequestController{
		requestCollection: requestCollection,
	}
}

// CreateBloodRequest - নতুন ব্লাড রিকোয়েস্ট তৈরি করুন
func (brc *BloodRequestController) CreateBloodRequest(c *fiber.Ctx) error {
	var req models.BloodRequestInput
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	bloodRequest := models.BloodRequest{
		ID:          primitive.NewObjectID(),
		PatientName: req.PatientName,
		BloodGroup:  req.BloodGroup,
		Location:    req.Location,
		Contact:     req.Contact,
		Urgency:     req.Urgency,
		Status:      "pending",
		RequestedAt: time.Now(),
	}

	_, err := brc.requestCollection.InsertOne(c.Context(), bloodRequest)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create blood request"})
	}

	return c.Status(201).JSON(bloodRequest)
}

// GetAllBloodRequests - সব ব্লাড রিকোয়েস্ট দেখুন (Admin)
func (brc *BloodRequestController) GetAllBloodRequests(c *fiber.Ctx) error {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 20)
	skip := (page - 1) * limit

	filter := bson.M{}
	if status := c.Query("status"); status != "" {
		filter["status"] = status
	}
	if urgency := c.Query("urgency"); urgency != "" {
		filter["urgency"] = urgency
	}

	findOptions := options.Find()
	findOptions.SetSkip(int64(skip))
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "requestedAt", Value: -1}})

	cursor, err := brc.requestCollection.Find(c.Context(), filter, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get requests"})
	}
	defer cursor.Close(c.Context())

	var requests []models.BloodRequest
	if err := cursor.All(c.Context(), &requests); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse requests"})
	}

	total, _ := brc.requestCollection.CountDocuments(c.Context(), filter)

	return c.Status(200).JSON(fiber.Map{
		"requests": requests,
		"total":    total,
		"page":     page,
		"limit":    limit,
	})
}

// GetMyBloodRequests - আমার রিকোয়েস্ট দেখুন
func (brc *BloodRequestController) GetMyBloodRequests(c *fiber.Ctx) error {
	contact := c.Query("contact")
	if contact == "" {
		return c.Status(400).JSON(fiber.Map{"error": "Contact number is required"})
	}

	filter := bson.M{"contact": contact}
	cursor, err := brc.requestCollection.Find(c.Context(), filter)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get your requests"})
	}
	defer cursor.Close(c.Context())

	var requests []models.BloodRequest
	if err := cursor.All(c.Context(), &requests); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse requests"})
	}

	return c.Status(200).JSON(requests)
}

// UpdateRequestStatus - রিকোয়েস্টের স্ট্যাটাস আপডেট করুন
func (brc *BloodRequestController) UpdateRequestStatus(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request ID"})
	}

	var req struct {
		Status string `json:"status"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	if req.Status != "pending" && req.Status != "completed" && req.Status != "cancelled" {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid status"})
	}

	result, err := brc.requestCollection.UpdateOne(
		c.Context(),
		bson.M{"_id": objID},
		bson.M{"$set": bson.M{"status": req.Status}},
	)
	if err != nil || result.MatchedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Request not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Request status updated"})
}

// DeleteBloodRequest - রিকোয়েস্ট ডিলিট করুন
func (brc *BloodRequestController) DeleteBloodRequest(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request ID"})
	}

	result, err := brc.requestCollection.DeleteOne(c.Context(), bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Request not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Request deleted"})
}

// AssignRequestToDonor - রিকোয়েস্ট ডোনার কে অ্যাসাইন করুন
func (brc *BloodRequestController) AssignRequestToDonor(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request ID"})
	}

	var req struct {
		DonorID string `json:"donorId"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	result, err := brc.requestCollection.UpdateOne(
		c.Context(),
		bson.M{"_id": objID},
		bson.M{"$set": bson.M{"assignedTo": req.DonorID, "status": "assigned"}},
	)
	if err != nil || result.MatchedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Request not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Request assigned to donor"})
}
