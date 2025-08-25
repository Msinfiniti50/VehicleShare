{
    "name": "RenteeProfile",
    "type": "object",
    "properties": {
    "full_name": {
        "type": "string"
    },
    "birthdate": {
        "type": "string",
            "format": "date"
    },
    "address": {
        "type": "string",
            "description": "Full street address"
    },
    "ssn_last4": {
        "type": "string",
            "description": "Last 4 digits of Social Security Number (for simulation)"
    },
    "status": {
        "type": "string",
            "enum": [
            "new",
            "pending_review",
            "approved",
            "deactivated"
        ],
            "default": "new",
            "description": "The current status of the rentee's account."
    },
    "rejection_reason": {
        "type": "string",
            "description": "Reason for deactivation, if applicable."
    }
},
    "required": [
    "full_name",
    "birthdate",
    "address",
    "ssn_last4"
]
}