package com.skillconnect.auth.dto;

/** Head-counts for the admin dashboard. */
public record UserStatsResponse(long totalUsers, long students, long admins) {
}
