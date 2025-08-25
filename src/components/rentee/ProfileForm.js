import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { User, Calendar, Home, Shield } from "lucide-react";

export default function ProfileForm({ user, onSubmit, loading }) {
    const [profileData, setProfileData] = useState({
        full_name: user?.full_name || '',
        birthdate: '',
        address: '',
        ssn_last4: ''
    });

    const handleInputChange = (field, value) => {
        setProfileData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(profileData);
    };

    return (
        <Card className="max-w-lg mx-auto">
            <CardHeader>
                <CardTitle>Complete Your Profile</CardTitle>
                <CardDescription>
                    We need a few more details to run a secure background check before you can rent.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="full_name">Full Name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                            <Input
                                id="full_name"
                                value={profileData.full_name}
                                onChange={(e) => handleInputChange('full_name', e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="birthdate">Date of Birth</Label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                            <Input
                                id="birthdate"
                                type="date"
                                value={profileData.birthdate}
                                onChange={(e) => handleInputChange('birthdate', e.target.value)}
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="address">Full Address</Label>
                        <div className="relative">
                            <Home className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                            <Input
                                id="address"
                                value={profileData.address}
                                onChange={(e) => handleInputChange('address', e.target.value)}
                                placeholder="123 Main St, Anytown, USA 12345"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="ssn_last4">SSN (Last 4 Digits)</Label>
                        <div className="relative">
                            <Shield className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                            <Input
                                id="ssn_last4"
                                value={profileData.ssn_last4}
                                onChange={(e) => handleInputChange('ssn_last4', e.target.value)}
                                maxLength="4"
                                pattern="\d{4}"
                                placeholder="XXXX"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    <div className="text-xs text-slate-500 bg-slate-100 p-3 rounded-lg">
                        <strong>Security Notice:</strong> Your information is used only for verification purposes. For a real application, this would be handled by a secure, third-party identity verification service.
                    </div>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-slate-800 hover:bg-slate-700"
                    >
                        {loading ? 'Submitting for Review...' : 'Submit for Background Check'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}