package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Donor struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name         string             `bson:"name" json:"name"`
	BloodGroup   string             `bson:"bloodGroup" json:"bloodGroup"`
	District     string             `bson:"district" json:"district"`
	Age          int                `bson:"age" json:"age"`
	Phone        string             `bson:"phone" json:"phone"`
	Gender       string             `bson:"gender" json:"gender"`
	HospitalName string             `bson:"hospitalName" json:"hospitalName"`
	LastDonation string             `bson:"lastDonation" json:"lastDonation"`
	Available    bool               `bson:"available" json:"available"`
	RegisteredAt time.Time          `bson:"registeredAt" json:"registeredAt"`
}

type DonorRequest struct {
	Name         string `json:"name"`
	BloodGroup   string `json:"bloodGroup"`
	District     string `json:"district"`
	Age          int    `json:"age"`
	Phone        string `json:"phone"`
	Gender       string `json:"gender"`
	HospitalName string `json:"hospitalName"`
	LastDonation string `json:"lastDonation"`
}
