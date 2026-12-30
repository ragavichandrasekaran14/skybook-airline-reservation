package com.example.filght.dto;

import com.example.filght.bean.Booking;
import com.example.filght.bean.BookingStatus;
import com.example.filght.bean.Payment;
import com.example.filght.bean.SeatClass;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ETicketDto {
    private String ticketNumber;
    private Long bookingId;
    private String pnrNumber;
    private BookingStatus bookingStatus;
    private LocalDateTime bookingDate;
    private String passengerAccountName;
    private String contactEmail;
    private String contactPhone;
    private String flightNumber;
    private String airlineName;
    private String origin;
    private String originCode;
    private String destination;
    private String destinationCode;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private Integer durationMinutes;
    private String aircraftType;
    private Integer stops;
    private SeatClass cabinClass;
    private BigDecimal totalAmount;
    private String transactionId;
    private String paymentMethod;
    private String paymentStatus;
    private LocalDateTime paymentDate;
    private List<PassengerDto> passengers;

    public static ETicketDto fromBooking(Booking booking) {
        ETicketDto dto = new ETicketDto();
        dto.setTicketNumber("ETKT-" + booking.getPnrNumber());
        dto.setBookingId(booking.getId());
        dto.setPnrNumber(booking.getPnrNumber());
        dto.setBookingStatus(booking.getStatus());
        dto.setBookingDate(booking.getBookingDate());
        dto.setPassengerAccountName(booking.getUser().getFullName());
        dto.setContactEmail(booking.getContactEmail());
        dto.setContactPhone(booking.getContactPhone());

        dto.setFlightNumber(booking.getFlight().getFlightNumber());
        dto.setAirlineName(booking.getFlight().getAirlineName());
        dto.setOrigin(booking.getFlight().getOrigin());
        dto.setOriginCode(booking.getFlight().getOriginCode());
        dto.setDestination(booking.getFlight().getDestination());
        dto.setDestinationCode(booking.getFlight().getDestinationCode());
        dto.setDepartureTime(booking.getFlight().getDepartureTime());
        dto.setArrivalTime(booking.getFlight().getArrivalTime());
        dto.setDurationMinutes(booking.getFlight().getDurationMinutes());
        dto.setAircraftType(booking.getFlight().getAircraftType());
        dto.setStops(booking.getFlight().getStops());
        dto.setCabinClass(booking.getCabinClass());
        dto.setTotalAmount(booking.getTotalAmount());

        Payment payment = booking.getPayment();
        if (payment != null) {
            dto.setTransactionId(payment.getTransactionId());
            dto.setPaymentMethod(payment.getPaymentMethod().name());
            dto.setPaymentStatus(payment.getStatus().name());
            dto.setPaymentDate(payment.getPaymentDate());
        }
        dto.setPassengers(booking.getPassengers().stream().map(PassengerDto::fromEntity).toList());
        return dto;
    }

    public String getTicketNumber() { return ticketNumber; }
    public void setTicketNumber(String ticketNumber) { this.ticketNumber = ticketNumber; }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public String getPnrNumber() { return pnrNumber; }
    public void setPnrNumber(String pnrNumber) { this.pnrNumber = pnrNumber; }

    public BookingStatus getBookingStatus() { return bookingStatus; }
    public void setBookingStatus(BookingStatus bookingStatus) { this.bookingStatus = bookingStatus; }

    public LocalDateTime getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDateTime bookingDate) { this.bookingDate = bookingDate; }

    public String getPassengerAccountName() { return passengerAccountName; }
    public void setPassengerAccountName(String passengerAccountName) { this.passengerAccountName = passengerAccountName; }

    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }

    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }

    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }

    public String getAirlineName() { return airlineName; }
    public void setAirlineName(String airlineName) { this.airlineName = airlineName; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getOriginCode() { return originCode; }
    public void setOriginCode(String originCode) { this.originCode = originCode; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public String getDestinationCode() { return destinationCode; }
    public void setDestinationCode(String destinationCode) { this.destinationCode = destinationCode; }

    public LocalDateTime getDepartureTime() { return departureTime; }
    public void setDepartureTime(LocalDateTime departureTime) { this.departureTime = departureTime; }

    public LocalDateTime getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(LocalDateTime arrivalTime) { this.arrivalTime = arrivalTime; }

    public Integer getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }

    public String getAircraftType() { return aircraftType; }
    public void setAircraftType(String aircraftType) { this.aircraftType = aircraftType; }

    public Integer getStops() { return stops; }
    public void setStops(Integer stops) { this.stops = stops; }

    public SeatClass getCabinClass() { return cabinClass; }
    public void setCabinClass(SeatClass cabinClass) { this.cabinClass = cabinClass; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public LocalDateTime getPaymentDate() { return paymentDate; }
    public void setPaymentDate(LocalDateTime paymentDate) { this.paymentDate = paymentDate; }

    public List<PassengerDto> getPassengers() { return passengers; }
    public void setPassengers(List<PassengerDto> passengers) { this.passengers = passengers; }
}
