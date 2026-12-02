package com.skillconnect.course.controller;

import com.skillconnect.course.dto.CourseRequest;
import com.skillconnect.course.dto.CourseResponse;
import com.skillconnect.course.service.CourseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;

/**
 * Reading courses is public (anyone can browse the catalogue).
 * Creating, updating and deleting require the ADMIN role (see SecurityConfig).
 */
@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    /** GET /api/courses - all courses, or filtered when keyword / category / level are given. */
    @GetMapping
    public List<CourseResponse> getAll(@RequestParam(required = false) String keyword,
                                       @RequestParam(required = false) String category,
                                       @RequestParam(required = false) String level) {
        boolean filtered = keyword != null || category != null || level != null;
        return filtered ? courseService.search(keyword, category, level) : courseService.getAll();
    }

    /** GET /api/courses/search?keyword=java&category=Programming */
    @GetMapping("/search")
    public List<CourseResponse> search(@RequestParam(required = false) String keyword,
                                       @RequestParam(required = false) String category,
                                       @RequestParam(required = false) String level) {
        return courseService.search(keyword, category, level);
    }

    /** GET /api/courses/categories - distinct category names, for filter chips and dropdowns. */
    @GetMapping("/categories")
    public List<String> categories() {
        return courseService.getCategories();
    }

    /** GET /api/courses/batch?ids=1,2,3 - used by the Enrollment Service. */
    @GetMapping("/batch")
    public List<CourseResponse> getByIds(@RequestParam List<Long> ids) {
        return courseService.getByIds(ids);
    }

    @GetMapping("/{id}")
    public CourseResponse getById(@PathVariable Long id) {
        return courseService.getById(id);
    }

    @PostMapping
    public ResponseEntity<CourseResponse> create(@Valid @RequestBody CourseRequest request) {
        CourseResponse created = courseService.create(request);
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(created);
    }

    @PutMapping("/{id}")
    public CourseResponse update(@PathVariable Long id, @Valid @RequestBody CourseRequest request) {
        return courseService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        courseService.delete(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }
}
