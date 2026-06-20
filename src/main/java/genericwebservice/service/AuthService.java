package genericwebservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.User;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Value("${app.auth.demo-user:admin}")
    private String demoUser;

    public boolean isSupported(Authentication authentication) {
        return authentication != null && authentication.isAuthenticated();
    }

    public String resolveSubject(Authentication authentication) {
        if (authentication.getPrincipal() instanceof User user) {
            return user.getUsername();
        }
        return authentication.getName();
    }

    public String getDemoUser() {
        return demoUser;
    }
}
