import React, { useState, useEffect } from "react";
import { Vehicle } from "@/entities/Vehicle";
import { User } from "@/entities/User";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Car, DollarSign, MapPin, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

const commonFeatures = [
    "GPS Navigation", "Bluetooth", "Air Conditioning", "Heated Seats",
    "Backup Camera", "Sunroof", "USB Charging", "Premium Audio",
    "Keyless Entry", "Cruise Control", "All-Wheel Drive", "Leather Seats"
];

export default function ListVehiclePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [user, setUser] = useState(null);
    const [vehicleData, setVehicleData] = useState({
        make: '',
        model: '',
        year: new Date().getFullYear(),
        color: '',
        license_plate: '',
        daily_rate: '',
        location: '',
        description: '',
        vehicle_type: '',
        transmission: 'automatic',
        fuel_type: 'gasoline',
        seats: 5,
        features: [],
        minimum_age: 21
    });

    useEffect(() => {
        checkAuthentication();
    }, []);

    const checkAuthentication = async () => {
        try {
            const currentUser = await User.me();
            setUser(currentUser);
        } catch (error) {
            // User not logged in, redirect to login
            await User.login();
        }
    };

    const handleInputChange = (field, value) => {
        setVehicleData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleFeatureToggle = (feature) => {
        setVehicleData(prev => ({
            ...prev,
            features: prev.features.includes(feature)
                ? prev.features.filter(f => f !== feature)
                : [...prev.features, feature]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await Vehicle.create({
                ...vehicleData,
                daily_rate: parseFloat(vehicleData.daily_rate),
                year: parseInt(vehicleData.year),
                seats: parseInt(vehicleData.seats),
                minimum_age: parseInt(vehicleData.minimum_age),
                is_available: true
            });

            navigate(createPageUrl("OwnersDashboard"));
        } catch (error) {
            console.error('Error creating vehicle:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 flex items-center justify-center">
                <Card>
                    <CardContent className="p-8 text-center">
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Authentication Required</h2>
                        <p className="text-slate-600 mb-6">Please log in to list your vehicle.</p>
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
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">List Your Vehicle</h1>
                    <p className="text-slate-600">Share your car and earn money when you're not using it</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Vehicle Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Car className="w-5 h-5" />
                                Vehicle Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="make">Make *</Label>
                                <Input
                                    id="make"
                                    value={vehicleData.make}
                                    onChange={(e) => handleInputChange('make', e.target.value)}
                                    placeholder="e.g. Toyota, BMW"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="model">Model *</Label>
                                <Input
                                    id="model"
                                    value={vehicleData.model}
                                    onChange={(e) => handleInputChange('model', e.target.value)}
                                    placeholder="e.g. Camry, X3"
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="year">Year *</Label>
                                <Input
                                    id="year"
                                    type="number"
                                    min="1990"
                                    max={new Date().getFullYear() + 1}
                                    value={vehicleData.year}
                                    onChange={(e) => handleInputChange('year', e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="color">Color</Label>
                                <Input
                                    id="color"
                                    value={vehicleData.color}
                                    onChange={(e) => handleInputChange('color', e.target.value)}
                                    placeholder="e.g. White, Black"
                                />
                            </div>
                            <div>
                                <Label htmlFor="license_plate">License Plate</Label>
                                <Input
                                    id="license_plate"
                                    value={vehicleData.license_plate}
                                    onChange={(e) => handleInputChange('license_plate', e.target.value)}
                                    placeholder="ABC1234"
                                />
                            </div>
                            <div>
                                <Label htmlFor="seats">Number of Seats</Label>
                                <Select
                                    value={vehicleData.seats.toString()}
                                    onValueChange={(value) => handleInputChange('seats', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[2, 4, 5, 7, 8].map(num => (
                                            <SelectItem key={num} value={num.toString()}>{num} seats</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Vehicle Type & Specs */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="w-5 h-5" />
                                Specifications
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="vehicle_type">Vehicle Type *</Label>
                                <Select
                                    value={vehicleData.vehicle_type}
                                    onValueChange={(value) => handleInputChange('vehicle_type', value)}
                                    required
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select vehicle type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="sedan">Sedan</SelectItem>
                                        <SelectItem value="suv">SUV</SelectItem>
                                        <SelectItem value="hatchback">Hatchback</SelectItem>
                                        <SelectItem value="truck">Truck</SelectItem>
                                        <SelectItem value="convertible">Convertible</SelectItem>
                                        <SelectItem value="sports_car">Sports Car</SelectItem>
                                        <SelectItem value="luxury">Luxury</SelectItem>
                                        <SelectItem value="electric">Electric</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="transmission">Transmission</Label>
                                <Select
                                    value={vehicleData.transmission}
                                    onValueChange={(value) => handleInputChange('transmission', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="automatic">Automatic</SelectItem>
                                        <SelectItem value="manual">Manual</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="fuel_type">Fuel Type</Label>
                                <Select
                                    value={vehicleData.fuel_type}
                                    onValueChange={(value) => handleInputChange('fuel_type', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="gasoline">Gasoline</SelectItem>
                                        <SelectItem value="hybrid">Hybrid</SelectItem>
                                        <SelectItem value="electric">Electric</SelectItem>
                                        <SelectItem value="diesel">Diesel</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="minimum_age">Minimum Renter Age</Label>
                                <Select
                                    value={vehicleData.minimum_age.toString()}
                                    onValueChange={(value) => handleInputChange('minimum_age', value)}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="18">18+</SelectItem>
                                        <SelectItem value="21">21+</SelectItem>
                                        <SelectItem value="25">25+</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pricing & Location */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="w-5 h-5" />
                                Pricing & Location
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label htmlFor="daily_rate">Daily Rate (USD) *</Label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                    <Input
                                        id="daily_rate"
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        value={vehicleData.daily_rate}
                                        onChange={(e) => handleInputChange('daily_rate', e.target.value)}
                                        className="pl-10"
                                        placeholder="50.00"
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <Label htmlFor="location">Pickup Location *</Label>
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                                    <Input
                                        id="location"
                                        value={vehicleData.location}
                                        onChange={(e) => handleInputChange('location', e.target.value)}
                                        className="pl-10"
                                        placeholder="City, Neighborhood"
                                        required
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Features */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Vehicle Features</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {commonFeatures.map((feature) => (
                                    <div key={feature} className="flex items-center space-x-2">
                                        <Checkbox
                                            id={feature}
                                            checked={vehicleData.features.includes(feature)}
                                            onCheckedChange={() => handleFeatureToggle(feature)}
                                        />
                                        <Label htmlFor={feature} className="text-sm">
                                            {feature}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Description */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Description</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Textarea
                                value={vehicleData.description}
                                onChange={(e) => handleInputChange('description', e.target.value)}
                                placeholder="Tell potential renters about your vehicle. What makes it special? Any important details they should know?"
                                rows={4}
                            />
                        </CardContent>
                    </Card>

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-800 hover:bg-slate-700 text-white py-3 text-lg font-medium"
                    >
                        {loading ? 'Creating Listing...' : 'List My Vehicle'}
                    </Button>
                </form>
            </div>
        </div>
    );
}