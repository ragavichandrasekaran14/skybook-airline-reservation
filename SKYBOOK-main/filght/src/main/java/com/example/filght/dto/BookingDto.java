package com.example.filght.dto;

import com.example.filght.bean.Booking;
import com.example.filght.bean.BookingStatus;
import com.example.filght.bean.SeatClass;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class BookingDto {
    private Long id;
    private String pnrNumber;
    private LocalDateTime bookingDate;
    private BigDecimal totalAmount;
    private Integer passengerCount;
    private SeatClass cabinClass;
    private BookingStatus status;
    private String contactEmail;
    private String contactPhone;
    private Long userId;
    private String userName;
    private String userEmail;
    private FlightDto flight;
    private List<PassengerDto> passengers;
    private PaymentDto payment;
    private CancellationDto cancellation;

    public static BookingDto fromEntity(Booking booking) {
        BookingDto dto = new BookingDto();
        dto.setId(booking.getId());
        dto.setPnrNumber(booking.getPnrNumber());
        dto.setBookingDate(booking.getBookingDate());
        dto.setTotalAmount(booking.getTotalAmount());
        dto.setPassengerCount(booking.getPassengerCount());
        dto.setCabinClass(booking.getCabinClass());
        dto.setStatus(booking.getStatus());
        dto.setContactEmail(booking.getContactEmail());
        dto.setContactPhone(booking.getContactPhone());
        dto.setUserId(booking.getUser().getId());
        dto.setUserName(booking.getUser().getFullName());
        dto.setUserEmail(booking.getUser().getEmail());
        dto.setFlight(FlightDto.fromEntity(booking.getFlight()));
        dto.setPassengers(booking.getPassengers().stream().map(PassengerDto::fromEntity).toList());
        dto.setPayment(PaymentDto.fromEntity(booking.getPayment()));
        dto.setCancellation(CancellationDto.fromEntity(booking.getCancellation()));
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPnrNumber() { return pnrNumber; }
    public void setPnrNumber(String pnrNumber) { this.pnrNumber = pnrNumber; }

    public LocalDateTime getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDateTime bookingDate) { this.bookingDate = bookingDate; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public Integer getPassengerCount() { return passengerCount; }
    public void setPassengerCount(Integer passengerCount) { this.passengerCount = passengerCount; }

    public SeatClass getCabinClass() { return cabinClass; }
    public void setCabinClass(SeatClass cabinClass) { this.cabinClass = cabinClass; }

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public FlightDto getFlight() { return flight; }
    public void setFlight(FlightDto flight) { this.flight = flight; }

    public List<PassengerDto> getPassengers() { return passengers; }
    public void setPassengers(List<PassengerDto> passengers) { this.passengers = passengers; }

    public PaymentDto getPayment() { return payment; }
    public void setPayment(PaymentDto payment) { this.payment = payment; }

    public CancellationDto getCancellation() { return cancellation; }
    public void setCancellation(CancellationDto cancellation) { this.cancellation = cancellation; }
}
