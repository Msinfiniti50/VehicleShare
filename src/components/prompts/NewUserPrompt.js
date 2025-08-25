import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Car, UserCircle } from 'lucide-react';

export default function NewUserPrompt() {
    return (
        <Card className="mb-8 bg-slate-800 border-slate-700 text-white shadow-2xl animate-fade-in">
            <CardHeader>
                <CardTitle className="text-2xl">Welcome to VehicleShare!</CardTitle>
                <CardDescription className="text-slate-300">
                    What would you like to do first? You can always do both.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col md:flex-row gap-4">
                <Link to={createPageUrl("ListVehicle")} className="flex-1">
                    <Button variant="outline" className="w-full h-28 flex-col gap-2 bg-slate-700/50 hover:bg-slate-700 border-slate-600 text-white transition-all duration-300 hover:border-amber-400">
                        <Car className="w-8 h-8 text-amber-400" />
                        <span className="text-lg font-semibold">List Your Vehicle</span>
                        <span className="text-sm font-normal text-slate-300">Become an Owner</span>
                    </Button>
                </Link>
                <Link to={createPageUrl("RenteeDashboard")} className="flex-1">
                    <Button variant="outline" className="w-full h-28 flex-col gap-2 bg-slate-700/50 hover:bg-slate-700 border-slate-600 text-white transition-all duration-300 hover:border-amber-400">
                        <UserCircle className="w-8 h-8 text-amber-400" />
                        <span className="text-lg font-semibold">Rent a Car</span>
                        <span className="text-sm font-normal text-slate-300">Become a Renter</span>
                    </Button>
                </Link>
            </CardContent>
        </Card>
    )
}