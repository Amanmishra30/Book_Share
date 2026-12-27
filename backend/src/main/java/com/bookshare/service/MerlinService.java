package com.bookshare.service;

import com.bookshare.web.Dto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import static org.springframework.http.HttpStatus.BAD_GATEWAY;
import static org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE;

@Service
public class MerlinService {

    private final RestClient.Builder restClientBuilder;

    @Value("${app.merlin.base-url}")
    private String merlinBaseUrl;

    @Value("${app.merlin.internal-token:}")
    private String internalToken;

    public MerlinService(RestClient.Builder restClientBuilder) {
        this.restClientBuilder = restClientBuilder;
    }

    public Dto.MerlinChatResponse chat(
            Dto.MerlinChatReq request,
            String authorization
    ) {
        if (internalToken == null || internalToken.isBlank()) {
            throw new ResponseStatusException(
                    SERVICE_UNAVAILABLE,
                    "Merlin integration is not configured."
            );
        }

        try {
            return restClientBuilder
                    .baseUrl(merlinBaseUrl)
                    .build()
                    .post()
                    .uri("/internal/chat")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header(HttpHeaders.AUTHORIZATION, authorization)
                    .header("X-BookShare-Internal-Token", internalToken)
                    .body(request)
                    .retrieve()
                    .body(Dto.MerlinChatResponse.class);

        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Unable to communicate with Merlin."
            );
        }
    }
}
