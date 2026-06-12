package com.kendall.crop.kendallweb.dto;

public class AiResponse {
    private String text;

    public AiResponse() {
    }

    public AiResponse(String text) {
        this.text = text;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
