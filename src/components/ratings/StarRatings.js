import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ rating, onRatingChange, readonly = false, size = "w-5 h-5" }) {
    const handleStarClick = (starIndex) => {
        if (!readonly && onRatingChange) {
            onRatingChange(starIndex + 1);
        }
    };

    return (
        <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, index) => (
                <button
                    key={index}
                    type="button"
                    className={`${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
                    onClick={() => handleStarClick(index)}
                    disabled={readonly}
                >
                    <Star
                        className={`${size} ${
                            index < rating
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                        } transition-colors`}
                    />
                </button>
            ))}
        </div>
    );
}