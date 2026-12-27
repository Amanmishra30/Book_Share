package com.bookshare.web;

import com.bookshare.security.AuthUser;
import com.bookshare.service.MerlinService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/merlin")
public class MerlinController {

    private final MerlinService merlinService;

    public MerlinController(MerlinService merlinService) {
        this.merlinService = merlinService;
    }

    @PostMapping("/chat")
    public Dto.MerlinChatResponse chat(
            @AuthenticationPrincipal AuthUser user,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization,
            @Valid @RequestBody Dto.MerlinChatReq request
    ) {
        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required."
            );
        }

        boolean invalidRole = request.messages().stream()
                .anyMatch(message ->
                        !message.role().equals("user")
                        && !message.role().equals("assistant")
                );

        if (invalidRole) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid chat message role."
            );
        }

        return merlinService.chat(request, authorization);
    }
}
