
import React, { useState, useEffect } from "react";
import { Vehicle } from "@/entities/Vehicle";
import { Booking } from "@/entities/Booking";
import { User } from "@/entities/User";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car, DollarSign, Calendar, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";
import StarRating from "../components/ratings/StarRating"; // New import

export default function MyVehiclesPage() {
    const [vehicles, setVehicles] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [vehicleRatings, setVehicleRatings] = useState({}); // New state for vehicle ratings
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const currentUser = await User.me();
            setUser(currentUser);

            const [vehicleData, bookingData] = await Promise.all([
                Vehicle.filter({ created_by: currentUser.email }),
                Booking.list('-created_date')
            ]);

            setVehicles(vehicleData);

            // Filter bookings for vehicles owned by current user
            const vehicleIds = vehicleData.map(v => v.id);
            const myBookings = bookingData.filter(booking =>
                vehicleIds.includes(booking.vehicle_id)
            );
            setBookings(myBookings);

            // Calculate average ratings for each vehicle
            const ratings = {};
            vehicleIds.forEach(vehicleId => {
                const vehicleBookings = myBookings.filter(b =>
                    b.vehicle_id === vehicleId && b.rating && b.rating > 0 && b.status === 'completed' // Consider only completed bookings with a rating
                );
                if (vehicleBookings.length > 0) {
                    const sum = vehicleBookings.reduce((acc, b) => acc + b.rating, 0);
                    ratings[vehicleId] = {
                        average: sum / vehicleBookings.length,
                        count: vehicleBookings.length
                    };
                }
            });
            setVehicleRatings(ratings);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleAvailability = async (vehicleId, currentStatus) => {
        try {
            await Vehicle.update(vehicleId, { is_available: !currentStatus });
            setVehicles(prev => prev.map(vehicle =>
                vehicle.id === vehicleId
                    ? { ...vehicle, is_available: !currentStatus }
                    : vehicle
            ));
        } catch (error) {
            console.error('Error updating vehicle availability:', error);
        }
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

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 flex items-center justify-center">
                <Card>
                    <CardContent className="p-8 text-center">
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Please Log In</h2>
                        <p className="text-slate-600 mb-6">You need to be logged in to view your vehicles.</p>
                        <Button onClick={() => User.login()}>
                            Log In
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">My Vehicles</h1>
                        <p className="text-slate-600 mt-1">Manage your listed vehicles and bookings</p>
                    </div>
                    <Link to={createPageUrl("ListVehicle")}>
                        <Button className="bg-slate-800 hover:bg-slate-700">
                            <Car className="w-4 h-4 mr-2" />
                            Add New Vehicle
                        </Button>
                    </Link>
                </div>

                <Tabs defaultValue="vehicles" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2 lg:w-[400px]">
                        <TabsTrigger value="vehicles">My Vehicles ({vehicles.length})</TabsTrigger>
                        <TabsTrigger value="bookings">Bookings ({bookings.length})</TabsTrigger>
                    </TabsList>

                    <TabsContent value="vehicles">
                        {vehicles.length === 0 ? (
                            <Card>
                                <CardContent className="p-12 text-center">
                                    <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <h3 className="text-xl font-semibold text-slate-600 mb-2">No vehicles listed yet</h3>
                                    <p className="text-slate-500 mb-6">Start earning by listing your first vehicle</p>
                                    <Link to={createPageUrl("ListVehicle")}>
                                        <Button className="bg-slate-800 hover:bg-slate-700">
                                            List Your First Vehicle
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {vehicles.map((vehicle) => {
                                    const rating = vehicleRatings[vehicle.id];
                                    return (
                                        <Card key={vehicle.id} className="overflow-hidden">
                                            <div className="relative">
                                                <img
                                                    src={vehicle.images?.[0] || "https://images.unsplash.com/photo-1549924231-f129b911e442?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                                                    alt={`${vehicle.make} ${vehicle.model}`}
                                                    className="w-full h-48 object-cover"
                                                />
                                                <div className="absolute top-3 right-3">
                                                    <Badge className={vehicle.is_available
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-red-100 text-red-800"
                                                    }>
                                                        {vehicle.is_available ? 'Available' : 'Unavailable'}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <CardContent className="p-4">
                                                <h3 className="text-lg font-bold text-slate-800 mb-1">
                                                    {vehicle.year} {vehicle.make} {vehicle.model}
                                                </h3>
                                                <p className="text-slate-600 text-sm mb-3">{vehicle.location}</p>

                                                <div className="flex items-center justify-between mb-3">
                                                    <div className="text-lg font-bold text-slate-800">
                                                        ${vehicle.daily_rate}/day
                                                    </div>
                                                    {rating && (
                                                        <div className="flex items-center space-x-1">
                                                            <StarRating rating={Math.round(rating.average)} readonly size="w-4 h-4" />
                                                            <span className="text-sm text-slate-600">
                                {rating.average.toFixed(1)} ({rating.count})
                              </span>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-end mb-4"> {/* Preserving right alignment for switch */}
                                                    <div className="flex items-center space-x-2">
                                                        {vehicle.is_available ? (
                                                            <Eye className="w-4 h-4 text-slate-400" />
                                                        ) : (
                                                            <EyeOff className="w-4 h-4 text-slate-400" />
                                                        )}
                                                        <Switch
                                                            checked={vehicle.is_available}
                                                            onCheckedChange={() => toggleAvailability(vehicle.id, vehicle.is_available)}
                                                        />
                                                    </div>
                                                </div>

                                                <Link to={createPageUrl(`VehicleDetail?id=${vehicle.id}`)}>
                                                    <Button variant="outline" className="w-full">
                                                        View Details
                                                    </Button>
                                                </Link>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="bookings">
                        {bookings.length === 0 ? (
                            <Card>
                                <CardContent className="p-12 text-center">
                                    <Calendar className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                                    <h3 className="text-xl font-semibold text-slate-600 mb-2">No bookings yet</h3>
                                    <p className="text-slate-500">Bookings for your vehicles will appear here</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-4">
                                {bookings.map((booking) => {
                                    const vehicle = vehicles.find(v => v.id === booking.vehicle_id);
                                    return (
                                        <Card key={booking.id}>
                                            <CardContent className="p-6">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <h3 className="text-lg font-semibold text-slate-800 mb-1">
                                                            {vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Vehicle'}
                                                        </h3>
                                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-slate-600">
                                                            <div>
                                                                <span className="font-medium">Renter:</span>
                                                                <div>{booking.renter_name}</div>
                                                                <div>{booking.renter_email}</div>
                                                            </div>
                                                            <div>
                                                                <span className="font-medium">Dates:</span>
                                                                <div>{format(new Date(booking.start_date), 'MMM d')} - {format(new Date(booking.end_date), 'MMM d')}</div>
                                                            </div>
                                                            <div>
                                                                <span className="font-medium">Total:</span>
                                                                <div className="text-lg font-bold text-slate-800">
                                                                    ${booking.total_amount}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <span className="font-medium">Phone:</span>
                                                                <div>{booking.renter_phone}</div>
                                                            </div>
                                                        </div>
                                                        {booking.special_requests && (
                                                            <div className="mt-3 text-sm">
                                                                <span className="font-medium text-slate-700">Special requests:</span>
                                                                <p className="text-slate-600">{booking.special_requests}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <Badge className={getBookingStatusColor(booking.status)}>
                                                            {booking.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}