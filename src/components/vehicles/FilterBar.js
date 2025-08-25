import React from "react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, SlidersHorizontal } from "lucide-react";

export default function FilterBar({ filters, onFiltersChange }) {
    const handleFilterChange = (key, value) => {
        onFiltersChange({ ...filters, [key]: value });
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <SlidersHorizontal className="w-5 h-5 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-800">Find Your Perfect Ride</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input
                        placeholder="Search location..."
                        value={filters.location || ''}
                        onChange={(e) => handleFilterChange('location', e.target.value)}
                        className="pl-10"
                    />
                </div>

                <Select
                    value={filters.vehicle_type || 'all'}
                    onValueChange={(value) => handleFilterChange('vehicle_type', value)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Vehicle Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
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

                <Select
                    value={filters.fuel_type || 'all'}
                    onValueChange={(value) => handleFilterChange('fuel_type', value)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Fuel Type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Fuel Types</SelectItem>
                        <SelectItem value="gasoline">Gasoline</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                        <SelectItem value="electric">Electric</SelectItem>
                        <SelectItem value="diesel">Diesel</SelectItem>
                    </SelectContent>
                </Select>

                <Select
                    value={filters.price_range || 'all'}
                    onValueChange={(value) => handleFilterChange('price_range', value)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Price Range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Prices</SelectItem>
                        <SelectItem value="0-50">$0 - $50/day</SelectItem>
                        <SelectItem value="51-100">$51 - $100/day</SelectItem>
                        <SelectItem value="101-200">$101 - $200/day</SelectItem>
                        <SelectItem value="201+">$201+/day</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}