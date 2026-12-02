package com.skillconnect.course.repository;

import com.skillconnect.course.entity.Course;
import com.skillconnect.course.entity.CourseLevel;
import org.springframework.data.jpa.domain.Specification;

import java.util.Locale;

/**
 * Building blocks for the course search. Each filter is only applied when the caller supplied it,
 * so "no filters" simply means "all courses".
 */
public final class CourseSpecifications {

    private CourseSpecifications() {
    }

    /** Keyword matches the title, category, trainer or description (case-insensitive). */
    public static Specification<Course> matchesKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return Specification.unrestricted();
        }
        String pattern = "%" + keyword.trim().toLowerCase(Locale.ROOT) + "%";
        return (root, query, cb) -> cb.or(
                cb.like(cb.lower(root.get("title")), pattern),
                cb.like(cb.lower(root.get("category")), pattern),
                cb.like(cb.lower(root.get("trainer")), pattern),
                cb.like(cb.lower(root.get("description")), pattern));
    }

    public static Specification<Course> hasCategory(String category) {
        if (category == null || category.isBlank()) {
            return Specification.unrestricted();
        }
        String value = category.trim().toLowerCase(Locale.ROOT);
        return (root, query, cb) -> cb.equal(cb.lower(root.get("category")), value);
    }

    public static Specification<Course> hasLevel(CourseLevel level) {
        if (level == null) {
            return Specification.unrestricted();
        }
        return (root, query, cb) -> cb.equal(root.get("level"), level);
    }
}
