package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	MongoURI  string
	JWTSecret string
	Port      string
	Env       string
}

var AppConfig *Config

func LoadConfig() {
	// Load .env file
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using defaults")
	}

	AppConfig = &Config{
		MongoURI:  getEnv("MONGODB_URI", "mongodb://localhost:27017"),
		JWTSecret: getEnv("JWT_SECRET", "blood-bank-secret-key-2024"),
		Port:      getEnv("PORT", "5000"),
		Env:       getEnv("ENV", "development"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}
