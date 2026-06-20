package genericwebservice.dto;

import java.time.Instant;
import java.util.List;

public record WebSocketChatEvent(
        String type,
        String name,
        String message,
        List<String> onlineUsers,
        Instant timestamp
) {

    public static WebSocketChatEvent onlineUsers(List<String> onlineUsers) {
        return new WebSocketChatEvent("ONLINE_USERS", null, null, onlineUsers, Instant.now());
    }

    public static WebSocketChatEvent chatMessage(String name, String message) {
        return new WebSocketChatEvent("CHAT_MESSAGE", name, message, null, Instant.now());
    }

    public static WebSocketChatEvent systemMessage(String message) {
        return new WebSocketChatEvent("SYSTEM_MESSAGE", null, message, null, Instant.now());
    }

    public static WebSocketChatEvent errorMessage(String message) {
        return new WebSocketChatEvent("ERROR", null, message, null, Instant.now());
    }
}