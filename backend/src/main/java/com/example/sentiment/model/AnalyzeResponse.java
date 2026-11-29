package com.example.sentiment.model;

import java.util.List;

public class AnalyzeResponse {

    private String sentiment;
    private String explication;
    private List<String> mots_cles;

    public AnalyzeResponse() {
    }

    public AnalyzeResponse(String sentiment,
                           String explication,
                           List<String> mots_cles) {
        this.sentiment = sentiment;
        this.explication = explication;
        this.mots_cles = mots_cles;
    }

    public String getSentiment() {
        return sentiment;
    }

    public void setSentiment(String sentiment) {
        this.sentiment = sentiment;
    }

    public String getExplication() {
        return explication;
    }

    public void setExplication(String explication) {
        this.explication = explication;
    }

    public List<String> getMots_cles() {
        return mots_cles;
    }

    public void setMots_cles(List<String> mots_cles) {
        this.mots_cles = mots_cles;
    }
}