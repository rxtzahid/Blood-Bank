package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type BloodStock struct {
	ID         primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	BloodGroup string             `bson:"bloodGroup" json:"bloodGroup"`
	Quantity   int                `bson:"quantity" json:"quantity"`
	UpdatedAt  time.Time          `bson:"updatedAt" json:"updatedAt"`
}

type UpdateStockRequest struct {
	BloodGroup string `json:"bloodGroup"`
	Quantity   int    `json:"quantity"`
	Action     string `json:"action"`
}
