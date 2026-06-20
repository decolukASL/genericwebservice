package genericwebservice.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import genericwebservice.dto.WebSocketChatEvent;
import genericwebservice.dto.WebSocketChatRequest;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class WebSocketChatService {

    private final ObjectMapper objectMapper;
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final Map<String, String> sessionUsers = new ConcurrentHashMap<>();

    public WebSocketChatService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public void registerSession(WebSocketSession session) throws IOException {
        sessions.put(session.getId(), session);
        sendEvent(session, WebSocketChatEvent.onlineUsers(getOnlineUsers()));
    }

    public void removeSession(WebSocketSession session) throws IOException {
        sessions.remove(session.getId());
        String removedUser = sessionUsers.remove(session.getId());
        if (StringUtils.hasText(removedUser) && !sessionUsers.containsValue(removedUser)) {
            broadcast(WebSocketChatEvent.systemMessage(removedUser + " left the chat"));
        }
        broadcast(WebSocketChatEvent.onlineUsers(getOnlineUsers()));
    }

    public void handleMessage(WebSocketSession session, String payload) throws IOException {
        WebSocketChatRequest request;
        try {
            request = objectMapper.readValue(payload, WebSocketChatRequest.class);
        } catch (JsonProcessingException ex) {
            sendEvent(session, WebSocketChatEvent.errorMessage("Invalid chat payload"));
            return;
        }

        if (!StringUtils.hasText(request.name()) || !StringUtils.hasText(request.type())) {
            sendEvent(session, WebSocketChatEvent.errorMessage("Fields 'name' and 'TYPE' are required"));
            return;
        }

        String userName = request.name().trim();
        boolean firstRegistration = registerUser(session, userName);

        if ("ADD_CHAT".equalsIgnoreCase(request.type())) {
            if (firstRegistration) {
                broadcast(WebSocketChatEvent.systemMessage(userName + " joined the chat"));
            }
            broadcast(WebSocketChatEvent.onlineUsers(getOnlineUsers()));
            if (StringUtils.hasText(request.message())) {
                broadcast(WebSocketChatEvent.chatMessage(userName, request.message().trim()));
            }
            return;
        }

        sendEvent(session, WebSocketChatEvent.errorMessage("Unsupported TYPE: " + request.type()));
    }

    private boolean registerUser(WebSocketSession session, String userName) {
        String previousUser = sessionUsers.put(session.getId(), userName);
        return !userName.equals(previousUser);
    }

    private List<String> getOnlineUsers() {
        return sessionUsers.values().stream()
                .distinct()
                .sorted(Comparator.naturalOrder())
                .toList();
    }

    private void broadcast(WebSocketChatEvent event) throws IOException {
        List<String> staleSessions = new ArrayList<>();
        for (WebSocketSession session : sessions.values()) {
            if (!session.isOpen()) {
                staleSessions.add(session.getId());
                continue;
            }
            sendEvent(session, event);
        }
        staleSessions.forEach(sessionUsers::remove);
        staleSessions.forEach(sessions::remove);
    }

    private void sendEvent(WebSocketSession session, WebSocketChatEvent event) throws IOException {
        String payload = objectMapper.writeValueAsString(event);
        synchronized (session) {
            if (session.isOpen()) {
                session.sendMessage(new TextMessage(payload));
            }
        }
    }
}