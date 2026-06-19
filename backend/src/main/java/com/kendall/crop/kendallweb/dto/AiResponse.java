package com.kendall.crop.kendallweb.dto;

import java.util.List;

public class AiResponse {
    private List<AiRecommendation> recomendaciones;
    private String resumen;
    private String rawText;

    public AiResponse() {
    }

    public AiResponse(List<AiRecommendation> recomendaciones, String resumen, String rawText) {
        this.recomendaciones = recomendaciones;
        this.resumen = resumen;
        this.rawText = rawText;
    }

    public List<AiRecommendation> getRecomendaciones() {
        return recomendaciones;
    }

    public void setRecomendaciones(List<AiRecommendation> recomendaciones) {
        this.recomendaciones = recomendaciones;
    }

    public String getResumen() {
        return resumen;
    }

    public void setResumen(String resumen) {
        this.resumen = resumen;
    }

    public String getRawText() {
        return rawText;
    }

    public void setRawText(String rawText) {
        this.rawText = rawText;
    }
}
