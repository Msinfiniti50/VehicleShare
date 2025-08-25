
import React, { useState, useEffect } from "react";
import { Vehicle } from "@/entities/Vehicle";
import { User } from "@/entities/User";
import { RenteeProfile } from "@/entities/RenteeProfile";
import VehicleCard from "../components/vehicles/VehicleCard";
import FilterBar from "../components/vehicles/FilterBar";
import NewUserPrompt from "../components/prompts/NewUserPrompt";
import { Skeleton } from "@/components/ui/skeleton";
import { Car } from "lucide-react";

export default function BrowsePage() {
    const [vehicles, setVehicles] = useState([]);
    const [filteredVehicles, setFilteredVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({});
    const [showNewUserPrompt, setShowNewUserPrompt] = useState(false);

    useEffect(() => {
        loadVehicles();
        checkUserStatus();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [vehicles, filters]);

    const checkUserStatus = async () => {
        try {
            const currentUser = await User.me();

            const [userVehicles, renterProfiles] = await Promise.all([
                Vehicle.filter({ created_by: currentUser.email }),
                RenteeProfile.filter({ created_by: currentUser.email })
            ]);

            const hasOwnerAccount = userVehicles.length > 0;
            const hasRenterAccount = renterProfiles.length > 0;

            if (!hasOwnerAccount && !hasRenterAccount) {
                setShowNewUserPrompt(true);
            } else {
                setShowNewUserPrompt(false); // Ensure it's false if they have accounts
            }

        } catch (error) {
            // Not logged in or error fetching user/profile, so not a "new" user in the context that needs a prompt
            // For this prompt's purpose, we only show it if a user is logged in AND has no profiles.
            // If not logged in, they can't create a profile yet anyway.
            setShowNewUserPrompt(false);
        }
    };

    const loadVehicles = async () => {
        try {
            const data = await Vehicle.filter({ is_available: true }, '-created_date');
            setVehicles(data);
        } catch (error) {
            console.error('Error loading vehicles:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...vehicles];

        if (filters.location) {
            filtered = filtered.filter(vehicle =>
                vehicle.location.toLowerCase().includes(filters.location.toLowerCase())
            );
        }

        if (filters.vehicle_type && filters.vehicle_type !== 'all') {
            filtered = filtered.filter(vehicle => vehicle.vehicle_type === filters.vehicle_type);
        }

        if (filters.fuel_type && filters.fuel_type !== 'all') {
            filtered = filtered.filter(vehicle => vehicle.fuel_type === filters.fuel_type);
        }

        if (filters.price_range && filters.price_range !== 'all') {
            const [min, max] = filters.price_range.split('-').map(p => p.replace('+', ''));
            filtered = filtered.filter(vehicle => {
                if (max) {
                    return vehicle.daily_rate >= parseInt(min) && vehicle.daily_rate <= parseInt(max);
                } else {
                    return vehicle.daily_rate >= parseInt(min);
                }
            });
        }

        setFilteredVehicles(filtered);
    };

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 text-white py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-6xl font-bold mb-6">
                        Rent the Perfect Car
                    </h1>
                    <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
                        Choose from thousands of vehicles shared by trusted owners in your neighborhood
                    </p>
                    <div className="flex items-center justify-center space-x-8 text-slate-300">
                        <div className="flex items-center">
                            <Car className="w-6 h-6 mr-2" />
                            <span>Verified Owners</span>
                        </div>
                        <div className="flex items-center">
                            <Car className="w-6 h-6 mr-2" />
                            <span>24/7 Support</span>
                        </div>
                        <div className="flex items-center">
                            <Car className="w-6 h-6 mr-2" />
                            <span>Instant Booking</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* New User Prompt */}
                {showNewUserPrompt && <NewUserPrompt />}

                {/* Filters */}
                <FilterBar filters={filters} onFiltersChange={setFilters} />

                {/* Results */}
                <div className="mt-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-2xl font-bold text-slate-800">
                            {loading ? 'Loading...' : `${filteredVehicles.length} vehicles available`}
                        </h2>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {Array(6).fill(0).map((_, i) => (
                                <div key={i} className="space-y-3">
                                    <Skeleton className="h-48 w-full rounded-lg" />
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            ))}
                        </div>
                    ) : filteredVehicles.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredVehicles.map((vehicle) => (
                                <VehicleCard key={vehicle.id} vehicle={vehicle} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-slate-600 mb-2">No vehicles found</h3>
                            <p className="text-slate-500">Try adjusting your search filters</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}