{
    "name": "Booking",
    "type": "object",
    "properties": {
    "vehicle_id": {
        "type": "string",
            "description": "ID of the booked vehicle"
    },
    "renter_email": {
        "type": "string",
            "description": "Email of the person renting"
    },
    "renter_name": {
        "type": "string",
            "description": "Name of the renter"
    },
    "start_date": {
        "type": "string",
            "format": "date",
            "description": "Rental start date"
    },
    "end_date": {
        "type": "string",
            "format": "date",
            "description": "Rental end date"
    },
    "total_amount": {
        "type": "number",
            "description": "Total rental cost"
    },
    "status": {
        "type": "string",
            "enum": [
            "pending",
            "confirmed",
            "active",
            "completed",
            "cancelled"
        ],
            "default": "pending",
            "description": "Booking status"
    },
    "pickup_location": {
        "type": "string",
            "description": "Where to pick up the vehicle"
    },
    "renter_phone": {
        "type": "string",
            "description": "Renter's phone number"
    },
    "special_requests": {
        "type": "string",
            "description": "Any special requests from the renter"
    },
    "rating": {
        "type": "number",
            "minimum": 1,
            "maximum": 5,
            "description": "Rental rating (1-5 stars)"
    },
    "review": {
        "type": "string",
            "description": "Written review of the rental experience"
    }
},
    "required": [
    "vehicle_id",
    "renter_email",
    "start_date",
    "end_date",
    "total_amount"
]
}