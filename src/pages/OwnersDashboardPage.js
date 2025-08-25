
import React, { useState, useEffect } from "react";
import { User } from "@/entities/User";
import { RenteeProfile } from "@/entities/RenteeProfile";
import { Booking } from "@/entities/Booking";
// Vehicle import is dynamic within loadData as per outline, so no top-level import here.
import ProfileForm from "../components/rentee/ProfileForm";
import StatusDisplay from "../components/rentee/StatusDisplay";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MyBookingsPage from "./MyBookingsPage"; // Re-using the page as a component
import { LogOut, Car, Settings } from "lucide-react"; // Import LogOut, Car, and Settings
import { Link } from "react-router-dom"; // Assuming react-router-dom for Link
import { createPageUrl } from "@/utils"; // Corrected import path

export default function RenteeDashboardPage() {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formLoading, setFormLoading] = useState(false);
    const [hasVehicles, setHasVehicles] = useState(false); // New state for vehicle ownership

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const currentUser = await User.me();
            setUser(currentUser);

            // Check if user has vehicles (is an owner)
            const { Vehicle } = await import("@/entities/Vehicle"); // Dynamic import for Vehicle
            const userVehicles = await Vehicle.filter({ created_by: currentUser.email });
            setHasVehicles(userVehicles.length > 0);

            const profiles = await RenteeProfile.filter({ created_by: currentUser.email });
            if (profiles.length > 0) {
                setProfile(profiles[0]);
            } else {
                // Create a new profile shell if one doesn't exist
                const newProfile = await RenteeProfile.create({
                    full_name: currentUser.full_name,
                    birthdate: '1990-01-01', // placeholder
                    address: 'placeholder',
                    ssn_last4: '0000', // placeholder
                    status: 'new'
                });
                setProfile(newProfile);
            }
        } catch (error) {
            console.error("Error loading data:", error);
            // If user is not logged in, User.me() will throw.
            // Let's redirect to login.
            await User.login();
        } finally {
            setLoading(false);
        }
    };

    const handleProfileSubmit = async (profileData) => {
        setFormLoading(true);
        try {
            // Update the profile with the form data and set status to pending
            const updatedProfile = await RenteeProfile.update(profile.id, {
                ...profileData,
                status: 'pending_review'
            });
            setProfile(updatedProfile);
        } catch (error) {
            console.error("Error submitting profile:", error);
        } finally {
            setFormLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await User.logout();
            window.location.href = createPageUrl("Browse"); // Redirect after logout
        } catch (error) {
            console.error('Error logging out:', error);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 flex items-center justify-center">
                <Card className="max-w-md">
                    <CardContent className="p-8 text-center">
                        <Car className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-slate-800 mb-4">Renter Login Required</h2>
                        <p className="text-slate-600 mb-6">Please log in to manage your profile and bookings.</p>
                        <Button onClick={() => User.login()} className="bg-slate-800 hover:bg-slate-700">Log In to Your Account</Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">Renter Dashboard</h1>
                        <p className="text-slate-600 mt-1">Welcome back, {user.full_name}</p>
                    </div>
                    <div className="flex items-center space-x-4"> {/* Added a div for horizontal spacing */}
                        {hasVehicles && ( // Conditionally render Owners Dashboard link
                            <Link to={createPageUrl("OwnersDashboard")}>
                                <Button variant="outline">
                                    <Settings className="w-4 h-4 mr-2" />
                                    Owners Dashboard
                                </Button>
                            </Link>
                        )}
                        <Button variant="outline" onClick={handleLogout}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="profile" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="profile">My Profile</TabsTrigger>
                        <TabsTrigger value="bookings">My Bookings</TabsTrigger>
                    </TabsList>

                    <TabsContent value="profile">
                        {profile && profile.status !== 'new' ? (
                            <StatusDisplay profile={profile} />
                        ) : (
                            <ProfileForm user={user} onSubmit={handleProfileSubmit} loading={formLoading} />
                        )}
                    </TabsContent>

                    <TabsContent value="bookings">
                        {profile?.status === 'approved' ? (
                            <MyBookingsPage />
                        ) : (
                            <Card>
                                <CardContent className="p-8 text-center">
                                    <h3 className="text-xl font-semibold text-slate-700">Profile Not Approved</h3>
                                    <p className="text-slate-500 mt-2">
                                        Your booking history will appear here once your profile is approved.
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}