package com.kendall.crop.kendallweb.controller;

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

	public AiController(ApiGemini apiGemini) {
		this.apiGemini = apiGemini;
	}

	@PostMapping("/recommend")
	public ResponseEntity<AiResponse> recommend(@RequestBody AiRequest request) {
		String prompt = request.getPrompt();
		String result = apiGemini.obtenerRecomendacion(prompt);
		AiResponse resp = new AiResponse(result);
		return ResponseEntity.ok(resp);
	}
}
