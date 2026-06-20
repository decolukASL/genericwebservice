package genericwebservice.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security.jwt")
public class JwtProperties {

    // Default values keep local/test environments functional if external config is missing.
    private String secret = "Z2VuZXJpY3dlYnNlcnZpY2UtamF2YS0yMS1zZWNyZXQta2V5LTEyMw==";
    private long expirationMs = 21600000L;

    public String getSecret() {
        return secret;
    }

    public void setSecret(String secret) {
        this.secret = secret;
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    public void setExpirationMs(long expirationMs) {
        this.expirationMs = expirationMs;
    }
}
