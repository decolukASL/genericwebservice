package genericwebservice.websocket;

import genericwebservice.service.WebSocketChatService;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
public class SysWebSocketHandler extends TextWebSocketHandler {

    private final WebSocketChatService webSocketChatService;

    public SysWebSocketHandler(WebSocketChatService webSocketChatService) {
        this.webSocketChatService = webSocketChatService;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        webSocketChatService.registerSession(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        webSocketChatService.handleMessage(session, message.getPayload());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        webSocketChatService.removeSession(session);
    }
}