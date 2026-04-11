package com.smartcampus.controller;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.io.IOException;
import java.io.InputStream;

/**
 * Serves a favicon for direct hits to the API origin (e.g. http://localhost:8080/favicon.ico)
 * so browsers do not receive an error response from secured routes.
 */
@Controller
public class FaviconController {

    @GetMapping("/favicon.ico")
    public void favicon(HttpServletResponse response) throws IOException {
        ClassPathResource resource = new ClassPathResource("static/favicon.svg");
        if (!resource.exists()) {
            response.setStatus(HttpStatus.NO_CONTENT.value());
            return;
        }
        response.setContentType("image/svg+xml");
        try (InputStream in = resource.getInputStream()) {
            in.transferTo(response.getOutputStream());
        }
    }
}
