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

type DonorController struct {
	donorCollection *mongo.Collection
}

func NewDonorController(donorCollection *mongo.Collection) *DonorController {
	return &DonorController{
		donorCollection: donorCollection,
	}
}

// CreateDonor - নতুন ডোনার তৈরি করুন
func (dc *DonorController) CreateDonor(c *fiber.Ctx) error {
	var req models.DonorRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	donor := models.Donor{
		ID:           primitive.NewObjectID(),
		Name:         req.Name,
		BloodGroup:   req.BloodGroup,
		District:     req.District,
		Age:          req.Age,
		Phone:        req.Phone,
		Gender:       req.Gender,
		HospitalName: req.HospitalName,
		LastDonation: req.LastDonation,
		Available:    true,
		RegisteredAt: time.Now(),
	}

	_, err := dc.donorCollection.InsertOne(c.Context(), donor)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create donor"})
	}

	return c.Status(201).JSON(donor)
}

// GetAllDonors - সব ডোনার দেখুন
func (dc *DonorController) GetAllDonors(c *fiber.Ctx) error {
	// Pagination
	page := c.QueryInt("page", 1)
	limit := c.QueryInt("limit", 10)
	skip := (page - 1) * limit

	findOptions := options.Find()
	findOptions.SetSkip(int64(skip))
	findOptions.SetLimit(int64(limit))
	findOptions.SetSort(bson.D{{Key: "registeredAt", Value: -1}})

	cursor, err := dc.donorCollection.Find(c.Context(), bson.M{}, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to get donors"})
	}
	defer cursor.Close(c.Context())

	var donors []models.Donor
	if err := cursor.All(c.Context(), &donors); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse donors"})
	}

	// Get total count
	total, _ := dc.donorCollection.CountDocuments(c.Context(), bson.M{})

	return c.Status(200).JSON(fiber.Map{
		"donors": donors,
		"total":  total,
		"page":   page,
		"limit":  limit,
	})
}

// SearchDonors - ব্লাড গ্রুপ বা জেলা অনুযায়ী সার্চ
func (dc *DonorController) SearchDonors(c *fiber.Ctx) error {
	bloodGroup := c.Query("bloodGroup")
	district := c.Query("district")

	filter := bson.M{"available": true}

	if bloodGroup != "" {
		filter["bloodGroup"] = bloodGroup
	}
	if district != "" {
		filter["district"] = district
	}

	findOptions := options.Find()
	findOptions.SetSort(bson.D{{Key: "name", Value: 1}})

	cursor, err := dc.donorCollection.Find(c.Context(), filter, findOptions)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to search donors"})
	}
	defer cursor.Close(c.Context())

	var donors []models.Donor
	if err := cursor.All(c.Context(), &donors); err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to parse donors"})
	}

	return c.Status(200).JSON(fiber.Map{
		"donors": donors,
		"count":  len(donors),
	})
}

// GetDonorByID - একটি ডোনারের তথ্য দেখুন
func (dc *DonorController) GetDonorByID(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid donor ID"})
	}

	var donor models.Donor
	err = dc.donorCollection.FindOne(c.Context(), bson.M{"_id": objID}).Decode(&donor)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "Donor not found"})
	}

	return c.Status(200).JSON(donor)
}

// UpdateDonor - ডোনার তথ্য আপডেট করুন
func (dc *DonorController) UpdateDonor(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid donor ID"})
	}

	var req models.DonorRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	update := bson.M{
		"$set": bson.M{
			"name":         req.Name,
			"bloodGroup":   req.BloodGroup,
			"district":     req.District,
			"age":          req.Age,
			"phone":        req.Phone,
			"gender":       req.Gender,
			"hospitalName": req.HospitalName,
			"lastDonation": req.LastDonation,
		},
	}

	result, err := dc.donorCollection.UpdateOne(c.Context(), bson.M{"_id": objID}, update)
	if err != nil || result.MatchedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Donor not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Donor updated successfully"})
}

// DeleteDonor - ডোনার ডিলিট করুন
func (dc *DonorController) DeleteDonor(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid donor ID"})
	}

	result, err := dc.donorCollection.DeleteOne(c.Context(), bson.M{"_id": objID})
	if err != nil || result.DeletedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Donor not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Donor deleted successfully"})
}

// UpdateDonorAvailability - ডোনারের স্ট্যাটাস আপডেট (Available/Not Available)
func (dc *DonorController) UpdateDonorAvailability(c *fiber.Ctx) error {
	id := c.Params("id")
	objID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid donor ID"})
	}

	var req struct {
		Available bool `json:"available"`
	}
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request body"})
	}

	result, err := dc.donorCollection.UpdateOne(
		c.Context(),
		bson.M{"_id": objID},
		bson.M{"$set": bson.M{"available": req.Available}},
	)
	if err != nil || result.MatchedCount == 0 {
		return c.Status(404).JSON(fiber.Map{"error": "Donor not found"})
	}

	return c.Status(200).JSON(fiber.Map{"message": "Donor availability updated"})
}
