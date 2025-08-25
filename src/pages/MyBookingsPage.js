import React, { useState, useEffect } from "react";
import { Booking } from "@/entities/Booking";
import { Vehicle } from "@/entities/Vehicle";
import { User } from "@/entities/User";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Car, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import RatingModal from "../components/ratings/RatingModal";
import StarRating from "../components/ratings/StarRating";

// Note: This page component is now used within RenteeDashboardPage.js
export default function MyBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [vehicles, setVehicles] = useState({});
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const [ratingModal, setRatingModal] = useState({ isOpen: false, booking: null });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const currentUser = await User.me();
            setUser(currentUser);

            // Get bookings made by current user
            const bookingData = await Booking.filter({ renter_email: currentUser.email }, '-created_date');
            setBookings(bookingData);

            // Get vehicle details for each booking
            const vehicleIds = [...new Set(bookingData.map(b => b.vehicle_id))];
            if (vehicleIds.length === 0) {
                setLoading(false);
                return;
            }

            const vehicleData = await Promise.all(
                vehicleIds.map(async (id) => {
                    const vehicles = await Vehicle.filter({ id });
                    return vehicles[0];
                })
            );

            // Create a map of vehicle id to vehicle data
            const vehicleMap = {};
            vehicleData.forEach(vehicle => {
                if (vehicle) {
                    vehicleMap[vehicle.id] = vehicle;
                }
            });
            setVehicles(vehicleMap);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRatingSubmit = async ({ rating, review }) => {
        try {
            await Booking.update(ratingModal.booking.id, {
                rating,
                review,
            });

            // Update local state
            setBookings(prev => prev.map(booking =>
                booking.id === ratingModal.booking.id
                    ? { ...booking, rating, review }
                    : booking
            ));
        } catch (error) {
            console.error('Error submitting rating:', error);
        }
    };

    const openRatingModal = (booking) => {
        setRatingModal({ isOpen: true, booking });
    };

    const closeRatingModal = () => {
        setRatingModal({ isOpen: false, booking: null });
    };

    const getBookingStatusColor = (status) => {
        const colors = {
            pending: "bg-yellow-100 text-yellow-800",
            confirmed: "bg-blue-100 text-blue-800",
            active: "bg-green-100 text-green-800",
            completed: "bg-gray-100 text-gray-800",
            cancelled: "bg-red-100 text-red-800"
        };
        return colors[status] || colors.pending;
    };

    if (loading) {
        return (
            <div className="space-y-4">
                {Array(3).fill(0).map((_, i) => (
                    <Card key={i}>
                        <CardContent className="p-6">
                            <div className="animate-pulse">
                                <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                                <div className="h-6 bg-slate-200 rounded w-1/2 mb-4"></div>
                                <div className="h-4 bg-slate-200 rounded w-full"></div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (bookings.length === 0) {
        return (
            <Card>
                <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-600 mb-2">No bookings yet</h3>
                    <p className="text-slate-500 mb-6">Start exploring and book your first vehicle</p>
                    <Link to={createPageUrl("Browse")}>
                        <Button className="bg-slate-800 hover:bg-slate-700">
                            Browse Available Vehicles
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        )
    }

    return (
        <div className="space-y-6">
            {bookings.map((booking) => {
                const vehicle = vehicles[booking.vehicle_id];
                const defaultImage = "https://images.unsplash.com/photo-1549924231-f129b911e442?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
                const canRate = booking.status === 'completed' && !booking.rating;

                return (
                    <Card key={booking.id} className="overflow-hidden">
                        <CardContent className="p-0">
                            <div className="flex flex-col md:flex-row">
                                <div className="w-full md:w-48 h-48 md:h-auto">
                                    <img
                                        src={vehicle?.images?.[0] || defaultImage}
                                        alt={vehicle ? `${vehicle.make} ${vehicle.model}` : 'Vehicle'}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="flex-1 p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-800 mb-1">
                                                {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle Details Loading...'}
                                            </h3>
                                            <div className="flex items-center text-slate-600 text-sm">
                                                <MapPin className="w-4 h-4 mr-1" />
                                                <span>{booking.pickup_location}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end space-y-2">
                                            <Badge className={getBookingStatusColor(booking.status)}>
                                                {booking.status}
                                            </Badge>
                                            {booking.rating && (
                                                <div className="flex items-center space-x-1">
                                                    <StarRating rating={booking.rating} readonly size="w-4 h-4" />
                                                    <span className="text-sm text-slate-600">Your rating</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                        <div>
                                            <div className="flex items-center text-slate-600 text-sm mb-1">
                                                <Calendar className="w-4 h-4 mr-1" />
                                                <span className="font-medium">Rental Period</span>
                                            </div>
                                            <div className="text-slate-800">
                                                {format(new Date(booking.start_date), 'MMM d')} - {format(new Date(booking.end_date), 'MMM d, yyyy')}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="text-slate-600 text-sm font-medium mb-1">Total Amount</div>
                                            <div className="text-xl font-bold text-slate-800">
                                                ${booking.total_amount}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="flex items-center text-slate-600 text-sm mb-1">
                                                <Phone className="w-4 h-4 mr-1" />
                                                <span className="font-medium">Contact</span>
                                            </div>
                                            <div className="text-slate-800 text-sm">
                                                {booking.renter_phone}
                                            </div>
                                        </div>
                                    </div>

                                    {booking.special_requests && (
                                        <div className="mb-4">
                                            <div className="text-slate-600 text-sm font-medium mb-1">Special Requests</div>
                                            <div className="text-slate-700 text-sm bg-slate-50 p-3 rounded-lg">
                                                {booking.special_requests}
                                            </div>
                                        </div>
                                    )}

                                    {booking.review && (
                                        <div className="mb-4">
                                            <div className="text-slate-600 text-sm font-medium mb-1">Your Review</div>
                                            <div className="text-slate-700 text-sm bg-slate-50 p-3 rounded-lg">
                                                {booking.review}
                                            </div>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center">
                                        <div className="text-slate-500 text-sm">
                                            Booked on {format(new Date(booking.created_date), 'MMM d, yyyy')}
                                        </div>

                                        <div className="flex items-center space-x-3">
                                            {canRate && (
                                                <Button
                                                    size="sm"
                                                    onClick={() => openRatingModal(booking)}
                                                    className="bg-yellow-600 hover:bg-yellow-700"
                                                >
                                                    Rate Rental
                                                </Button>
                                            )}
                                            {vehicle && (
                                                <Link to={createPageUrl(`VehicleDetail?id=${vehicle.id}`)}>
                                                    <Button variant="outline" size="sm">
                                                        View Vehicle
                                                    </Button>
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}

            <RatingModal
                booking={ratingModal.booking}
                vehicle={ratingModal.booking ? vehicles[ratingModal.booking.id] : null}
                isOpen={ratingModal.isOpen}
                onClose={closeRatingModal}
                onSubmit={handleRatingSubmit}
            />
        </div>
    );
}