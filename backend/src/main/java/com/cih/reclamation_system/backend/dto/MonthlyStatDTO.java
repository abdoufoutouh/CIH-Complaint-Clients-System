package com.cih.reclamation_system.backend.dto;

public class MonthlyStatDTO {

    private String month;
    private Long count;

    public MonthlyStatDTO(String month, Long count) {
        this.month = month;
        this.count = count;
    }

    public String getMonth() {
        return month;
    }

    public Long getCount() {
        return count;
    }

    public void setMonth(String month) {
        this.month = month;
    }

    public void setCount(Long count) {
        this.count = count;
    }
}
