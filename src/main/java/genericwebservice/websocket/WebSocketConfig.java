package genericwebservice.websocket;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class WebSocketConfig implements WebSocketConfigurer {

    private final SysWebSocketHandler sysWebSocketHandler;

    public WebSocketConfig(SysWebSocketHandler sysWebSocketHandler) {
        this.sysWebSocketHandler = sysWebSocketHandler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(sysWebSocketHandler, "/api/sys_web_socket")
                .setAllowedOriginPatterns("*");
    }
}