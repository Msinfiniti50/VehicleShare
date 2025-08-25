import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Clock, CheckCircle, XCircle, Search } from "lucide-react";

const statusConfig = {
    pending_review: {
        icon: Clock,
        title: "Profile Under Review",
        description: "Your information has been submitted for a background check. This usually takes 1-2 business days. We'll notify you once it's complete.",
        color: "text-yellow-600",
        bg: "bg-yellow-50",
    },
    approved: {
        icon: CheckCircle,
        title: "Profile Approved!",
        description: "Congratulations! Your account is fully active. You can now browse and book vehicles.",
        color: "text-green-600",
        bg: "bg-green-50",
    },
    deactivated: {
        icon: XCircle,
        title: "Account Deactivated",
        description: "Your account has been deactivated. Please contact support for more information.",
        color: "text-red-600",
        bg: "bg-red-50",
    }
};

export default function StatusDisplay({ profile }) {
    const config = statusConfig[profile.status];

    if (!config) return null;

    const Icon = config.icon;

    return (
        <Card className={`border-0 shadow-none ${config.bg}`}>
            <CardHeader className="flex flex-row items-center gap-4">
                <Icon className={`w-10 h-10 ${config.color}`} />
                <div>
                    <CardTitle className={config.color}>{config.title}</CardTitle>
                    <CardDescription className="mt-1 text-slate-600">
                        {config.description}
                        {profile.status === 'deactivated' && profile.rejection_reason && (
                            <span className="block mt-2 font-medium">Reason: {profile.rejection_reason}</span>
                        )}
                    </CardDescription>
                </div>
            </CardHeader>
            {profile.status === 'approved' && (
                <CardContent>
                    <Link to={createPageUrl("Browse")}>
                        <Button className="bg-slate-800 hover:bg-slate-700">
                            <Search className="w-4 h-4 mr-2" />
                            Start Browsing Cars
                        </Button>
                    </Link>
                </CardContent>
            )}
        </Card>
    );
}