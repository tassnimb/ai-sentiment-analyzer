package com.example.sentiment.controller;

import com.example.sentiment.model.AnalyzeRequest;
import com.example.sentiment.model.AnalyzeResponse;
import com.example.sentiment.model.ErrorResponse;
import com.example.sentiment.service.GeminiService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class AnalyzeController {

    private final GeminiService geminiService;

    public AnalyzeController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @GetMapping("/test")
    public String test() {
        return "OK";
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyze(@RequestBody AnalyzeRequest request) {

        if (request.getText() == null ||
                request.getText().trim().isEmpty()) {

            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Texte vide"));
        }

        if (request.getText().length() > 1000) {

            return ResponseEntity.badRequest()
                    .body(new ErrorResponse("Texte trop long"));
        }

        try {

            AnalyzeResponse response =
                    geminiService.analyze(request.getText());

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new ErrorResponse(
                            "Gemini indisponible : " + e.getMessage()
                    ));
        }
    }
}