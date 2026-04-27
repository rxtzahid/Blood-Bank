package controllers

import (
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"golang.org/x/crypto/bcrypt"

	"backend/internal/models"
)

type AuthController struct {
	userCollection *mongo.Collection
}

func NewAuthController(userCollection *mongo.Collection) *AuthController {
	return &AuthController{
		userCollection: userCollection,
	}
}

func (ac *AuthController) Register(c *fiber.Ctx) error {
	var req models.RegisterRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Check if user exists
	var existingUser models.User
	err := ac.userCollection.FindOne(c.Context(), bson.M{"email": req.Email}).Decode(&existingUser)
	if err == nil {
		return c.Status(400).JSON(fiber.Map{"error": "Email already registered"})
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to hash password"})
	}

	// Create user
	user := models.User{
		ID:           primitive.NewObjectID(),
		FullName:     req.FullName,
		Email:        req.Email,
		Password:     string(hashedPassword),
		IsAdmin:      req.Email == "admin@gmail.com",
		RegisteredAt: time.Now(),
	}

	_, err = ac.userCollection.InsertOne(c.Context(), user)
	if err != nil {
		return c.Status(500).JSON(fiber.Map{"error": "Failed to create user"})
	}

	// Generate token
	token := generateToken(user.ID.Hex(), user.Email, user.IsAdmin)

	return c.Status(201).JSON(fiber.Map{
		"message": "User created successfully",
		"token":   token,
		"user": fiber.Map{
			"id":       user.ID.Hex(),
			"fullName": user.FullName,
			"email":    user.Email,
			"isAdmin":  user.IsAdmin,
		},
	})
}

func (ac *AuthController) Login(c *fiber.Ctx) error {
	var req models.LoginRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid request"})
	}

	// Find user
	var user models.User
	err := ac.userCollection.FindOne(c.Context(), bson.M{"email": req.Email}).Decode(&user)
	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	// Check password
	err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(req.Password))
	if err != nil {
		return c.Status(401).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	// Generate token
	token := generateToken(user.ID.Hex(), user.Email, user.IsAdmin)

	return c.Status(200).JSON(fiber.Map{
		"message": "Login successful",
		"token":   token,
		"user": fiber.Map{
			"id":       user.ID.Hex(),
			"fullName": user.FullName,
			"email":    user.Email,
			"isAdmin":  user.IsAdmin,
		},
	})
}

func (ac *AuthController) GetMe(c *fiber.Ctx) error {
	userId := c.Locals("userId").(string)

	objId, err := primitive.ObjectIDFromHex(userId)
	if err != nil {
		return c.Status(400).JSON(fiber.Map{"error": "Invalid user ID"})
	}

	var user models.User
	err = ac.userCollection.FindOne(c.Context(), bson.M{"_id": objId}).Decode(&user)
	if err != nil {
		return c.Status(404).JSON(fiber.Map{"error": "User not found"})
	}

	return c.Status(200).JSON(fiber.Map{
		"id":       user.ID.Hex(),
		"fullName": user.FullName,
		"email":    user.Email,
		"isAdmin":  user.IsAdmin,
	})
}

func generateToken(userID, email string, isAdmin bool) string {
	claims := jwt.MapClaims{
		"userId":  userID,
		"email":   email,
		"isAdmin": isAdmin,
		"exp":     time.Now().Add(time.Hour * 24).Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, _ := token.SignedString([]byte("blood-bank-secret-key-2024"))
	return tokenString
}
