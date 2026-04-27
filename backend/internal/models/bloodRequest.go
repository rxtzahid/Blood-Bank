package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type BloodRequest struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	PatientName string             `bson:"patientName" json:"patientName"`
	BloodGroup  string             `bson:"bloodGroup" json:"bloodGroup"`
	Location    string             `bson:"location" json:"location"`
	Contact     string             `bson:"contact" json:"contact"`
	Urgency     string             `bson:"urgency" json:"urgency"`
	Status      string             `bson:"status" json:"status"`
	RequestedAt time.Time          `bson:"requestedAt" json:"requestedAt"`
}

type BloodRequestInput struct {
	PatientName string `json:"patientName"`
	BloodGroup  string `json:"bloodGroup"`
	Location    string `json:"location"`
	Contact     string `json:"contact"`
	Urgency     string `json:"urgency"`
}
