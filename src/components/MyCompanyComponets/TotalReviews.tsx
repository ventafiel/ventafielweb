import React from "react";
import { Box, Typography, LinearProgress, Stack, Chip } from "@mui/material";
import StarIcon from "@mui/icons-material/Star";

const reviews = {
    average: 4.89,
    total: 187,
    counts: {
        5: 124,
        4: 40,
        3: 12,
        2: 7,
        1: 2,
    },
    newThisWeek: 5,
};

const TotalReview = () => {
    return (
        <Box
            sx={{
                backgroundColor: "white",
                borderRadius: 2,
                p: 3,
                boxShadow: 1,
                maxWidth: 350,
            }}
        >
            {/* Calificación promedio */}
            <Stack direction="row" alignItems="center" spacing={1}>
                <Typography variant="h4" fontWeight="bold">
                    {reviews.average.toFixed(2)}
                </Typography>
                <StarIcon sx={{ color: "#673AB7" }} />
            </Stack>

            {/* Total de reseñas */}
            <Typography variant="body1" color="text.secondary">
                Total {reviews.total} reviews
            </Typography>

            <Typography variant="body2" color="text.secondary">
                All reviews are from genuine customers
            </Typography>

            {/* Botón de nuevas reseñas */}
            <Chip
                label={`+${reviews.newThisWeek} This week`}
                size="small"
                sx={{ mt: 1, backgroundColor: "#EDE7F6", color: "#673AB7" }}
            />

            {/* Barra de calificación */}
            <Box mt={2}>
                {[5, 4, 3, 2, 1].map((star) => (
                    <Stack key={star} direction="row" alignItems="center" spacing={1}>
                        <Typography variant="body2">{star} Star</Typography>
                        <Box sx={{ flexGrow: 1 }}>
                            <LinearProgress
                                variant="determinate"
                                value={(6)}
                                sx={{
                                    height: 8,
                                    borderRadius: 5,
                                    backgroundColor: "#EDE7F6",
                                    "& .MuiLinearProgress-bar": { backgroundColor: "#673AB7" },
                                }}
                            />
                        </Box>
                        <Typography variant="body2">{3}</Typography>
                    </Stack>
                ))}
            </Box>
        </Box>
    );
};

export default TotalReview;
