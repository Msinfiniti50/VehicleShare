{
    "name": "Vehicle",
    "type": "object",
    "properties": {
    "make": {
        "type": "string",
            "description": "Vehicle make (e.g., Toyota, BMW)"
    },
    "model": {
        "type": "string",
            "description": "Vehicle model (e.g., Camry, X3)"
    },
    "year": {
        "type": "number",
            "description": "Year of manufacture"
    },
    "color": {
        "type": "string",
            "description": "Vehicle color"
    },
    "license_plate": {
        "type": "string",
            "description": "License plate number"
    },
    "daily_rate": {
        "type": "number",
            "description": "Daily rental rate in dollars"
    },
    "location": {
        "type": "string",
            "description": "Pickup location (city, neighborhood)"
    },
    "description": {
        "type": "string",
            "description": "Detailed description of the vehicle"
    },
    "vehicle_type": {
        "type": "string",
            "enum": [
            "sedan",
            "suv",
            "hatchback",
            "truck",
            "convertible",
            "sports_car",
            "luxury",
            "electric"
        ],
            "description": "Type of vehicle"
    },
    "transmission": {
        "type": "string",
            "enum": [
            "automatic",
            "manual"
        ],
            "default": "automatic"
    },
    "fuel_type": {
        "type": "string",
            "enum": [
            "gasoline",
            "hybrid",
            "electric",
            "diesel"
        ],
            "default": "gasoline"
    },
    "seats": {
        "type": "number",
            "description": "Number of seats"
    },
    "features": {
        "type": "array",
            "items": {
            "type": "string"
        },
        "description": "Vehicle features (GPS, Bluetooth, etc.)"
    },
    "images": {
        "type": "array",
            "items": {
            "type": "string"
        },
        "description": "Array of image URLs"
    },
    "is_available": {
        "type": "boolean",
            "default": true,
            "description": "Whether the vehicle is available for rent"
    },
    "minimum_age": {
        "type": "number",
            "default": 21,
            "description": "Minimum age requirement for renting"
    }
},
    "required": [
    "make",
    "model",
    "year",
    "daily_rate",
    "location",
    "vehicle_type"
]
}