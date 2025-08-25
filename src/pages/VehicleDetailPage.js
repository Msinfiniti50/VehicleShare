
import React, { useState, useEffect } from "react";
import { Vehicle } from "@/entities/Vehicle";
import { Booking } from "@/entities/Booking";
import { User } from "@/entities/User";
import { RenteeProfile } from "@/entities/RenteeProfile"; // Added import
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Users, Fuel, Settings, Calendar, DollarSign, Star } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import ReviewsSection from "../components/vehicles/ReviewsSection";
import StarRating from "../components/ratings/StarRating";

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

export default function VehicleDetailPage() {
    const [vehicle, setVehicle] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [averageRating, setAverageRating] = useState(0);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [bookingError, setBookingError] = useState(null); // Added state
    const [bookingData, setBookingData] = useState({
        start_date: '',
        end_date: '',
        renter_phone: '',
        special_requests: ''
    });

    const urlParams = new URLSearchParams(window.location.search);
    const vehicleId = urlParams.get('id');

    useEffect(() => {
        if (vehicleId) {
            loadVehicle();
            loadReviews();
        }
    }, [vehicleId]);

    const loadVehicle = async () => {
        try {
            const vehicles = await Vehicle.filter({ id: vehicleId });
            if (vehicles.length > 0) {
                setVehicle(vehicles[0]);
            }
        } catch (error) {
            console.error('Error loading vehicle:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadReviews = async () => {
        try {
            const bookings = await Booking.filter({
                vehicle_id: vehicleId,
                status: 'completed'
            });

            const reviewsWithRatings = bookings.filter(b => b.rating && b.rating > 0);
            setReviews(reviewsWithRatings);

            if (reviewsWithRatings.length > 0) {
                const sum = reviewsWithRatings.reduce((acc, b) => acc + b.rating, 0);
                setAverageRating(sum / reviewsWithRatings.length);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    };

    const calculateTotal = () => {
        if (!bookingData.start_date || !bookingData.end_date || !vehicle) {
            return 0;
        }
        const days = differenceInDays(new Date(bookingData.end_date), new Date(bookingData.start_date)) + 1;
        return days * vehicle.daily_rate;
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        setBookingError(null); // Clear previous errors

        try {
            const user = await User.me();

            // Check rentee profile status
            const profiles = await RenteeProfile.filter({ created_by: user.email });
            const profile = profiles[0];

            if (!profile || profile.status !== 'approved') {
                let errorMsg = "Your account is not approved for rentals. Please check your Renter Dashboard for status updates.";
                if (!profile || profile.status === 'new') {
                    errorMsg = "Please complete your profile on the Renter Dashboard before booking.";
                } else if (profile.status === 'pending_review') {
                    errorMsg = "Your profile is under review. You'll be able to book once it's approved.";
                } else if (profile.status === 'deactivated') {
                    errorMsg = "Your account has been deactivated. Please contact support.";
                }
                setBookingError(errorMsg);
                setBookingLoading(false);
                return;
            }

            const total = calculateTotal();

            await Booking.create({
                vehicle_id: vehicleId,
                renter_email: user.email,
                renter_name: user.full_name,
                start_date: bookingData.start_date,
                end_date: bookingData.end_date,
                total_amount: total,
                pickup_location: vehicle.location,
                renter_phone: bookingData.renter_phone,
                special_requests: bookingData.special_requests,
                status: 'pending'
            });

            alert('Booking request sent! The owner will contact you soon.');
            setBookingData({
                start_date: '',
                end_date: '',
                renter_phone: '',
                special_requests: ''
            });
        } catch (error) {
            if (error.message.includes("No user is logged in")) {
                // Attempt to log in, then re-throw or handle as needed
                // For now, we'll just show an alert, assuming login will redirect or open a modal
                alert('Please login to book this vehicle.');
                User.login(); // This might trigger a redirect, so the rest of the function won't run.
            } else {
                console.error('Error creating booking:', error);
                setBookingError("An unexpected error occurred. Please try again.");
            }
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid lg:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <Skeleton className="h-64 w-full rounded-xl" />
                            <Skeleton className="h-8 w-3/4" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                        <div>
                            <Skeleton className="h-64 w-full rounded-xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!vehicle) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Vehicle not found</h2>
                    <p className="text-slate-600">The vehicle you're looking for doesn't exist.</p>
                </div>
            </div>
        );
    }

    const defaultImage = "https://images.unsplash.com/photo-1549924231-f129b911e442?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Vehicle Info */}
                    <div>
                        <div className="relative rounded-xl overflow-hidden mb-6">
                            <img
                                src={vehicle.images?.[0] || defaultImage}
                                alt={`${vehicle.make} ${vehicle.model}`}
                                className="w-full h-64 object-cover"
                            />
                            <div className="absolute top-4 right-4">
                                <Badge className={`${typeColors[vehicle.vehicle_type]} border-0 font-medium`}>
                                    {vehicle.vehicle_type.replace('_', ' ')}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <h1 className="text-3xl font-bold text-slate-800 mb-2">
                                    {vehicle.year} {vehicle.make} {vehicle.model}
                                </h1>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center text-slate-600">
                                        <MapPin className="w-5 h-5 mr-2" />
                                        <span>{vehicle.location}</span>
                                    </div>
                                    {reviews.length > 0 && (
                                        <div className="flex items-center space-x-2">
                                            <StarRating rating={Math.round(averageRating)} readonly size="w-5 h-5" />
                                            <span className="text-slate-600">
                        {averageRating.toFixed(1)} ({reviews.length} review{reviews.length !== 1 ? 's' : ''})
                      </span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center space-x-6 text-slate-600">
                                    <div className="flex items-center">
                                        <Users className="w-5 h-5 mr-2" />
                                        <span>{vehicle.seats} seats</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Settings className="w-5 h-5 mr-2" />
                                        <span className="capitalize">{vehicle.transmission}</span>
                                    </div>
                                    <div className="flex items-center">
                                        <Fuel className="w-5 h-5 mr-2" />
                                        <span className="capitalize">{vehicle.fuel_type}</span>
                                    </div>
                                </div>
                            </div>

                            {vehicle.description && (
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 mb-2">Description</h3>
                                    <p className="text-slate-600 leading-relaxed">{vehicle.description}</p>
                                </div>
                            )}

                            {vehicle.features && vehicle.features.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 mb-3">Features</h3>
                                    <div className="grid grid-cols-2 gap-2">
                                        {vehicle.features.map((feature, index) => (
                                            <div key={index} className="flex items-center text-slate-600">
                                                <Star className="w-4 h-4 mr-2 text-yellow-500" />
                                                <span>{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <h3 className="text-lg font-semibold text-slate-800 mb-3">Vehicle Details</h3>
                                <div className="grid grid-cols-2 gap-4 text-slate-600">
                                    <div>
                                        <span className="font-medium">Color:</span>
                                        <span className="ml-2">{vehicle.color || 'Not specified'}</span>
                                    </div>
                                    <div>
                                        <span className="font-medium">Min. Age:</span>
                                        <span className="ml-2">{vehicle.minimum_age}+</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Booking Form */}
                    <div>
                        <Card className="sticky top-6">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Book This Vehicle</span>
                                    <div className="text-right">
                                        <div className="text-2xl font-bold text-slate-800">
                                            ${vehicle.daily_rate}
                                        </div>
                                        <div className="text-slate-500 text-sm">per day</div>
                                    </div>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <form onSubmit={handleBooking} className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label htmlFor="start_date">Start Date</Label>
                                            <Input
                                                id="start_date"
                                                type="date"
                                                value={bookingData.start_date}
                                                onChange={(e) => setBookingData(prev => ({
                                                    ...prev,
                                                    start_date: e.target.value
                                                }))}
                                                min={format(new Date(), 'yyyy-MM-dd')}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="end_date">End Date</Label>
                                            <Input
                                                id="end_date"
                                                type="date"
                                                value={bookingData.end_date}
                                                onChange={(e) => setBookingData(prev => ({
                                                    ...prev,
                                                    end_date: e.target.value
                                                }))}
                                                min={bookingData.start_date || format(new Date(), 'yyyy-MM-dd')}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <Label htmlFor="renter_phone">Phone Number</Label>
                                        <Input
                                            id="renter_phone"
                                            type="tel"
                                            value={bookingData.renter_phone}
                                            onChange={(e) => setBookingData(prev => ({
                                                ...prev,
                                                renter_phone: e.target.value
                                            }))}
                                            placeholder="Your phone number"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <Label htmlFor="special_requests">Special Requests (Optional)</Label>
                                        <Textarea
                                            id="special_requests"
                                            value={bookingData.special_requests}
                                            onChange={(e) => setBookingData(prev => ({
                                                ...prev,
                                                special_requests: e.target.value
                                            }))}
                                            placeholder="Any special requests or questions?"
                                            rows={3}
                                        />
                                    </div>

                                    {bookingData.start_date && bookingData.end_date && (
                                        <div className="bg-slate-50 p-4 rounded-lg">
                                            <div className="flex justify-between items-center text-slate-700">
                        <span>
                          {differenceInDays(new Date(bookingData.end_date), new Date(bookingData.start_date)) + 1} days
                        </span>
                                                <span className="font-semibold">
                          ${calculateTotal().toFixed(2)} total
                        </span>
                                            </div>
                                        </div>
                                    )}

                                    {bookingError && (
                                        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                                            {bookingError}
                                        </div>
                                    )}

                                    <Button
                                        type="submit"
                                        disabled={bookingLoading}
                                        className="w-full bg-slate-800 hover:bg-slate-700 text-white py-3 font-medium"
                                    >
                                        {bookingLoading ? 'Sending Request...' : 'Request to Book'}
                                    </Button>

                                    <p className="text-xs text-slate-500 text-center">
                                        You won't be charged yet. The owner will contact you to confirm.
                                    </p>
                                </form>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-12">
                    <ReviewsSection reviews={reviews} />
                </div>
            </div>
        </div>
    );
}