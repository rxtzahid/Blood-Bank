package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type BloodReceived struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	DonorID      primitive.ObjectID `bson:"donorId" json:"donorId"`
	DonorName    string             `bson:"donorName" json:"donorName"`
	BloodGroup   string             `bson:"bloodGroup" json:"bloodGroup"`
	District     string             `bson:"district" json:"district"`
	Hospital     string             `bson:"hospital" json:"hospital"`
	ReceivedBy   string             `bson:"receivedBy" json:"receivedBy"`
	ReceivedDate time.Time          `bson:"receivedDate" json:"receivedDate"`
	Status       string             `bson:"status" json:"status"`
}
