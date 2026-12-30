package com.example.filght.dto;

import java.math.BigDecimal;
import java.util.List;

public class AdminDashboardDto {
    private long totalUsers;
    private long totalFlights;
    private long scheduledFlights;
    private long totalBookings;
    private long confirmedBookings;
    private long pendingBookings;
    private long cancelledBookings;
    private BigDecimal totalRevenue;
    private List<BookingDto> recentBookings;

    public long getTotalUsers() { return totalUsers; }
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }

    public long getTotalFlights() { return totalFlights; }
    public void setTotalFlights(long totalFlights) { this.totalFlights = totalFlights; }

    public long getScheduledFlights() { return scheduledFlights; }
    public void setScheduledFlights(long scheduledFlights) { this.scheduledFlights = scheduledFlights; }

    public long getTotalBookings() { return totalBookings; }
    public void setTotalBookings(long totalBookings) { this.totalBookings = totalBookings; }

    public long getConfirmedBookings() { return confirmedBookings; }
    public void setConfirmedBookings(long confirmedBookings) { this.confirmedBookings = confirmedBookings; }

    public long getPendingBookings() { return pendingBookings; }
    public void setPendingBookings(long pendingBookings) { this.pendingBookings = pendingBookings; }

    public long getCancelledBookings() { return cancelledBookings; }
    public void setCancelledBookings(long cancelledBookings) { this.cancelledBookings = cancelledBookings; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public List<BookingDto> getRecentBookings() { return recentBookings; }
    public void setRecentBookings(List<BookingDto> recentBookings) { this.recentBookings = recentBookings; }
}
