package com.smartcampus.security;

import com.smartcampus.entity.User;
import com.smartcampus.service.UserService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

/**
 * Handles successful OAuth2 login and redirects to frontend with JWT token.
 */
@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    private final JwtUtil jwtUtil;
    private final UserService userService;
    private final String frontendUrl;

    public OAuth2LoginSuccessHandler(JwtUtil jwtUtil,
                                        UserService userService,
                                        @Value("${app.frontend-url:http://localhost:3000}") String frontendUrl) {
        this.jwtUtil = jwtUtil;
        this.userService = userService;
        this.frontendUrl = frontendUrl;
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                         HttpServletResponse response,
                                         Authentication authentication) throws IOException, ServletException {
        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();

        // Extract user info from Google OAuth
        String googleId = oauth2User.getAttribute("sub");
        String email = oauth2User.getAttribute("email");
        String name = oauth2User.getAttribute("name");
        String picture = oauth2User.getAttribute("picture");

        // Find or create user
        User user = userService.findOrCreateUser(googleId, email, name, picture);

        // Update last login time
        user.setLastLoginAt(LocalDateTime.now());

        // Generate JWT token
        String token = jwtUtil.generateToken(user);

        // Redirect to frontend with token
        String redirectUrl = frontendUrl + "/auth/callback?token=" + token;
        response.sendRedirect(redirectUrl);
    }
}
