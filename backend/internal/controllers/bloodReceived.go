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

type BloodReceivedController struct {
	receivedCollection *mongo.Collection
	donorCollection    *mongo.Collection
	stockCollection    *mongo.Collection
}

func NewBloodReceivedController(receivedCollection *mongo.Collection) *BloodReceivedController {
	return &BloodReceivedController{
		receivedCollection: receivedCollection,
	}
}

// CreateBloodReceived - রক্ত গ্রহণের রেকর্ড তৈরি করুন
func (brc *BloodReceivedController) CreateBloodReceived(c *fiber.Ctx) error {
	var req struct {
		DonorID      string `json:"donorId"`
		ReceivedBy   string `json:"receivedBy"`
		HospitalName string `json:"hospitalName"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	donorObjID, err := primitive.ObjectIDFromHex(req.DonorID)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid donor ID"})
	}

	// ডোনারের তথ্য নিন
	var donor models.Donor
	err = brc.donorCollection.FindOne(c.Context(), bson.M{"_id": donorObjID}).Decode(&donor)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Donor not found"})
	}

	// রক্ত গ্রহণের রেকর্ড তৈরি করুন
	record := models.BloodReceived{
		ID:           primitive.NewObjectID(),
		DonorID:      donor.ID,
		DonorName:    donor.Name,
		BloodGroup:   donor.BloodGroup,
		District:     donor.District,
		Hospital:     donor.HospitalName,
		ReceivedBy:   req.ReceivedBy,
		ReceivedDate: time.Now(),
		Status:       "completed",
	}

	_, err = brc.receivedCollection.InsertOne(c.Context(), record)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create received record"})
	}

	// ডোনারের স্ট্যাটাস আপডেট করুন
	_, err = brc.donorCollection.UpdateOne(
		c.Context(),
		bson.M{"_id": donorObjID},
		bson.M{"$set": bson.M{"available": false}},
	)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to update donor status"})
	}

	return c.Status(201).JSON(record)
}

// GetAllBloodReceived - সব রক্ত গ্রহণের রেকর্ড দেখুন
func (brc *BloodReceivedController) GetAllBloodReceived(c *fiber.Ctx) error {
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 20)
	skip := (page - 1) * limit

	findOptions := options.Find()
	findOptions.SetSkip(int64(skip))
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "receivedDate", Value: -1}})

	cursor, err := brc.receivedCollection.Find(c.Context(), bson.M{}, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get records"})
	}
	defer cursor.Close(c.Context())

	var records []models.BloodReceived
	if err := cursor.All(c.Context(), &records); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse records"})
	}

	total, _ := brc.receivedCollection.CountDocuments(c.Context(), bson.M{})

	return c.Status(200).JSON(fiber.Map{
		"records": records,
		"total":   total,
		"page":    page,
		"limit":   limit,
	})
}

// GetBloodReceivedStats - স্ট্যাটিস্টিক্স দেখুন
func (brc *BloodReceivedController) GetBloodReceivedStats(c *fiber.Ctx) error {
	// Total blood received by blood group
	pipeline := mongo.Pipeline{
		{{Key: "$group", Value: bson.M{"_id": "$bloodGroup", "count": bson.M{"$sum": 1}}}},
	}

	cursor, err := brc.receivedCollection.Aggregate(c.Context(), pipeline)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get stats"})
	}
	defer cursor.Close(c.Context())

	var stats []bson.M
	if err := cursor.All(c.Context(), &stats); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse stats"})
	}

	// Total received count
	total, _ := brc.receivedCollection.CountDocuments(c.Context(), bson.M{})

	return c.Status(200).JSON(fiber.Map{
		"byBloodGroup": stats,
		"total":        total,
	})
}
