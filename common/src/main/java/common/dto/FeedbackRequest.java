package common.dto;

public class FeedbackRequest {
    
    private Integer rating;
    private String comment;
    private String suggestions;
    
    // Constructors
    public FeedbackRequest() {}
    
    public FeedbackRequest(Integer rating, String comment, String suggestions) {
        this.rating = rating;
        this.comment = comment;
        this.suggestions = suggestions;
    }
    
    // Getters and Setters
    public Integer getRating() {
        return rating;
    }
    
    public void setRating(Integer rating) {
        this.rating = rating;
    }
    
    public String getComment() {
        return comment;
    }
    
    public void setComment(String comment) {
        this.comment = comment;
    }
    
    public String getSuggestions() {
        return suggestions;
    }
    
    public void setSuggestions(String suggestions) {
        this.suggestions = suggestions;
    }
}
