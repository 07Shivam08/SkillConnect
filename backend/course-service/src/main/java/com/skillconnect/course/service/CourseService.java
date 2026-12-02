package com.skillconnect.course.service;

import com.skillconnect.common.exception.BadRequestException;
import com.skillconnect.common.exception.ConflictException;
import com.skillconnect.common.exception.ResourceNotFoundException;
import com.skillconnect.course.dto.CourseRequest;
import com.skillconnect.course.dto.CourseResponse;
import com.skillconnect.course.entity.Course;
import com.skillconnect.course.entity.CourseLevel;
import com.skillconnect.course.repository.CourseRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Locale;

import static com.skillconnect.course.repository.CourseSpecifications.hasCategory;
import static com.skillconnect.course.repository.CourseSpecifications.hasLevel;
import static com.skillconnect.course.repository.CourseSpecifications.matchesKeyword;

@Service
public class CourseService {

    private static final Sort NEWEST_FIRST = Sort.by(Sort.Direction.DESC, "id");
    private static final int MAX_BATCH_SIZE = 100;

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> getAll() {
        return courseRepository.findAll(NEWEST_FIRST).stream().map(CourseResponse::from).toList();
    }

    /** Search by keyword (title, category, trainer, description), category and level. All filters are optional. */
    @Transactional(readOnly = true)
    public List<CourseResponse> search(String keyword, String category, String level) {
        var spec = matchesKeyword(keyword).and(hasCategory(category)).and(hasLevel(parseLevel(level)));
        return courseRepository.findAll(spec, NEWEST_FIRST).stream().map(CourseResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse getById(Long id) {
        return CourseResponse.from(find(id));
    }

    /** Used by the Enrollment Service to fetch several courses in one call. Unknown ids are skipped. */
    @Transactional(readOnly = true)
    public List<CourseResponse> getByIds(Collection<Long> ids) {
        if (ids.size() > MAX_BATCH_SIZE) {
            throw new BadRequestException("You can request at most " + MAX_BATCH_SIZE + " courses at once");
        }
        return courseRepository.findAllById(ids).stream().map(CourseResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<String> getCategories() {
        return courseRepository.findDistinctCategories();
    }

    @Transactional
    public CourseResponse create(CourseRequest request) {
        if (courseRepository.existsByTitleIgnoreCase(request.title().trim())) {
            throw new ConflictException("A course with this title already exists");
        }
        Course course = new Course();
        apply(course, request);
        return CourseResponse.from(courseRepository.save(course));
    }

    @Transactional
    public CourseResponse update(Long id, CourseRequest request) {
        Course course = find(id);
        if (courseRepository.existsByTitleIgnoreCaseAndIdNot(request.title().trim(), id)) {
            throw new ConflictException("Another course already uses this title");
        }
        apply(course, request);
        return CourseResponse.from(courseRepository.saveAndFlush(course));
    }

    @Transactional
    public void delete(Long id) {
        courseRepository.delete(find(id));
    }

    private Course find(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course " + id + " not found"));
    }

    private static void apply(Course course, CourseRequest r) {
        course.setTitle(r.title().trim());
        course.setCategory(r.category().trim());
        course.setDescription(r.description().trim());
        course.setDuration(r.duration().trim());
        course.setTrainer(r.trainer().trim());
        course.setFee(r.fee());
        course.setLevel(r.level());
    }

    private static CourseLevel parseLevel(String level) {
        if (level == null || level.isBlank()) {
            return null;
        }
        try {
            return CourseLevel.valueOf(level.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Level must be BEGINNER, INTERMEDIATE or ADVANCED");
        }
    }
}
