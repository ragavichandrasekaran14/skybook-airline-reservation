package com.example.filght.dto;

import com.example.filght.bean.Cancellation;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CancellationDto {
    private Long id;
    private Long bookingId;
    private String pnrNumber;
    private String reason;
    private BigDecimal refundAmount;
    private BigDecimal cancellationFee;
    private LocalDateTime cancelledAt;
    private String refundStatus;

    public static CancellationDto fromEntity(Cancellation cancellation) {
        if (cancellation == null) return null;
        CancellationDto dto = new CancellationDto();
        dto.setId(cancellation.getId());
        dto.setBookingId(cancellation.getBooking().getId());
        dto.setPnrNumber(cancellation.getBooking().getPnrNumber());
        dto.setReason(cancellation.getReason());
        dto.setRefundAmount(cancellation.getRefundAmount());
        dto.setCancellationFee(cancellation.getCancellationFee());
        dto.setCancelledAt(cancellation.getCancelledAt());
        dto.setRefundStatus(cancellation.getRefundStatus());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public String getPnrNumber() { return pnrNumber; }
    public void setPnrNumber(String pnrNumber) { this.pnrNumber = pnrNumber; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }

    public BigDecimal getCancellationFee() { return cancellationFee; }
    public void setCancellationFee(BigDecimal cancellationFee) { this.cancellationFee = cancellationFee; }

    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }

    public String getRefundStatus() { return refundStatus; }
    public void setRefundStatus(String refundStatus) { this.refundStatus = refundStatus; }
}
