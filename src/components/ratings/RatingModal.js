import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import StarRating from "./StarRating";

export default function RatingModal({ booking, vehicle, isOpen, onClose, onSubmit }) {
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (rating === 0) return;

        setSubmitting(true);
        try {
            await onSubmit({ rating, review });
            setRating(0);
            setReview("");
            onClose();
        } catch (error) {
            console.error('Error submitting rating:', error);
        } finally {
            setSubmitting(false);
        }
    };