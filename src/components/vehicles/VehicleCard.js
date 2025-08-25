import React, { useState, useEffect } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Fuel, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Booking } from "@/entities/Booking";
import StarRating from "../ratings/StarRating";

const typeColors = {
    sedan: "bg-blue-100 text-blue-800",
    suv: "bg-green-100 text-green-800",
    hatchback: "bg-purple-100 text-purple-800",
    truck: "bg-orange-100 text-orange-800",
    convertible: "bg-pink-100 text-pink-800",
    sports_car: "bg-red-100 text-red-800",
    luxury: "bg-yellow-100 text-yellow-800",
    electric: "bg-emerald-100 text-emerald-800"
};

export default function VehicleCard({ vehicle }) {
    const [averageRating, setAverageRating] = useState(0);
    const [totalReviews, setTotalReviews] = useState(0);
    const defaultImage = "https://images.unsplash.com/photo-1549924231-f129b911e442?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

    useEffect(() => {
        loadRatings();
    }, [vehicle.id]);

    const loadRatings = async () => {
        try {
            const bookings = await Booking.filter({
                vehicle_id: vehicle.id,
                status: 'completed'
            });

            const ratingsWithValues = bookings.filter(b => b.rating && b.rating > 0);
            if (ratingsWithValues.length > 0) {
                const sum = ratingsWithValues.reduce((acc, b) => acc + b.rating, 0);
                setAverageRating(sum / ratingsWithValues.length);
                setTotalReviews(ratingsWithValues.length);
            }
        } catch (error) {
            console.error('Error loading ratings:', error);
        }
    };

    return (
        <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 bg-white border-slate-200">
            <div className="relative overflow-hidden">
                <img
                    src={vehicle.images?.[0] || defaultImage}
                    alt={`${vehicle.make} ${vehicle.model}`}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3">
                    <Badge className={`${typeColors[vehicle.vehicle_type]} border-0 font-medium`}>
                        {vehicle.vehicle_type.replace('_', ' ')}
                    </Badge>
                </div>
                <div className="absolute top-3 left-3">
                    <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1">
                        <span className="text-lg font-bold text-slate-800">${vehicle.daily_rate}</span>
                        <span className="text-sm text-slate-600">/day</span>
                    </div>
                </div>
            </div>

            <CardContent className="p-4">
                <div className="mb-3">
                    <h3 className="text-xl font-bold text-slate-800 group-hover:text-slate-900 transition-colors">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                    </h3>
                    <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center text-slate-500">
                            <MapPin className="w-4 h-4 mr-1" />
                            <span className="text-sm">{vehicle.location}</span>
                        </div>
                        {totalReviews > 0 && (
                            <div className="flex items-center space-x-1">
                                <StarRating rating={Math.round(averageRating)} readonly size="w-4 h-4" />
                                <span className="text-sm text-slate-600">({totalReviews})</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center space-x-4 text-sm text-slate-600 mb-4">
                    <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        <span>{vehicle.seats} seats</span>
                    </div>
                    <div className="flex items-center">
                        <Settings className="w-4 h-4 mr-1" />
                        <span className="capitalize">{vehicle.transmission}</span>
                    </div>
                    <div className="flex items-center">
                        <Fuel className="w-4 h-4 mr-1" />
                        <span className="capitalize">{vehicle.fuel_type}</span>
                    </div>
                </div>

                {vehicle.features && vehicle.features.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-4">
                        {vehicle.features.slice(0, 3).map((feature, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                                {feature}
                            </Badge>
                        ))}
                        {vehicle.features.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                                +{vehicle.features.length - 3} more
                            </Badge>
                        )}
                    </div>
                )}
            </CardContent>

            <CardFooter className="p-4 pt-0">
                <Link to={createPageUrl(`VehicleDetail?id=${vehicle.id}`)} className="w-full">
                    <Button className="w-full bg-slate-800 hover:bg-slate-700 text-white font-medium">
                        View Details & Book
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    );
}