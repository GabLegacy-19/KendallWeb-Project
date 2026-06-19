package com.kendall.crop.kendallweb.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.kendall.crop.kendallweb.api.ApiGemini;
import com.kendall.crop.kendallweb.dto.AiRequest;
import com.kendall.crop.kendallweb.dto.AiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {

	private final ApiGemini apiGemini;
	private final ObjectMapper objectMapper = new ObjectMapper();

	public AiController(ApiGemini apiGemini) {
		this.apiGemini = apiGemini;
	}

	@PostMapping("/recommend")
	public ResponseEntity<AiResponse> recommend(@RequestBody AiRequest request) {
		String prompt = request.getPrompt();
		String result = apiGemini.obtenerRecomendacion(prompt);

		try {
			String cleanedResult = cleanJsonResponse(result);
			AiResponse resp = objectMapper.readValue(cleanedResult, AiResponse.class);
			resp.setRawText(result);
			return ResponseEntity.ok(resp);
		} catch (Exception e) {
			AiResponse fallback = new AiResponse();
			fallback.setResumen("No se pudo parsear la respuesta de la IA. Mostrando texto sin formato.");
			fallback.setRawText(result);
			return ResponseEntity.ok(fallback);
		}
	}

	private String cleanJsonResponse(String response) {
		if (response == null || response.isBlank()) {
			return response;
		}

		String cleaned = response.trim();
		cleaned = cleaned.replaceAll("(?i)```json", "");
		cleaned = cleaned.replaceAll("```", "");

		int startIndex = cleaned.indexOf('{');
		int endIndex = cleaned.lastIndexOf('}');
		if (startIndex >= 0 && endIndex >= startIndex) {
			cleaned = cleaned.substring(startIndex, endIndex + 1);
		}

		return cleaned.trim();
	}
}
