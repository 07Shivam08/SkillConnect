package com.skillconnect.enrollment.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.math.BigDecimal;

/** The course fields this service needs, as returned by the Course Service. */
@JsonIgnoreProperties(ignoreUnknown = true)
public record CourseSummary(
        Long id,
        String title,
        String category,
        String duration,
        String trainer,
        BigDecimal fee,
        String level) {
}
