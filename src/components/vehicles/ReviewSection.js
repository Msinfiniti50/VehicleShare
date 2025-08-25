import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StarRating from "../ratings/StarRating";
import { format } from "date-fns";

export default function ReviewsSection({ reviews }) {
    if (!reviews || reviews.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-slate-500 text-center py-8">No reviews yet</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Reviews ({reviews.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {reviews.map((booking) => (
                    <div key={booking.id} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
                        <div className="flex items-start justify-between mb-2">
                            <div>
                                <h4 className="font-medium text-slate-800">{booking.renter_name}</h4>
                                <div className="flex items-center space-x-2 mt-1">
                                    <StarRating rating={booking.rating} readonly size="w-4 h-4" />
                                    <span className="text-sm text-slate-500">
                    {format(new Date(booking.updated_date), 'MMM d, yyyy')}
                  </span>
                                </div>
                            </div>
                        </div>
                        {booking.review && (
                            <p className="text-slate-700 leading-relaxed">{booking.review}</p>
                        )}
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}