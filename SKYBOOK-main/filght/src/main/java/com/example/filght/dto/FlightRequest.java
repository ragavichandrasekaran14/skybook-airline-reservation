package com.example.filght.dto;

import com.example.filght.bean.FlightStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FlightRequest {

    @NotBlank(message = "Flight number is required")
    @Size(max = 20, message = "Flight number cannot exceed 20 characters")
    private String flightNumber;

    @NotBlank(message = "Airline name is required")
    @Size(max = 100, message = "Airline name cannot exceed 100 characters")
    private String airlineName;

    @NotBlank(message = "Origin city is required")
    private String origin;

    @NotBlank(message = "Origin airport code is required")
    @Size(min = 2, max = 10, message = "Origin code must be 2 to 10 characters")
    private String originCode;

    @NotBlank(message = "Destination city is required")
    private String destination;

    @NotBlank(message = "Destination airport code is required")
    @Size(min = 2, max = 10, message = "Destination code must be 2 to 10 characters")
    private String destinationCode;

    @NotNull(message = "Departure time is required")
    private LocalDateTime departureTime;

    @NotNull(message = "Arrival time is required")
    private LocalDateTime arrivalTime;

    @NotNull(message = "Economy base price is required")
    @DecimalMin(value = "1.00", message = "Base price must be positive")
    private BigDecimal basePrice;

    @DecimalMin(value = "1.00", message = "Business price must be positive")
    private BigDecimal businessPrice;

    @DecimalMin(value = "1.00", message = "First class price must be positive")
    private BigDecimal firstClassPrice;

    @NotNull(message = "Total seats is required")
    @Min(value = 6, message = "Flight must have at least 6 seats")
    @Max(value = 300, message = "Total seats cannot exceed 300")
    private Integer totalSeats;

    private String aircraftType;

    @Min(value = 0, message = "Stops cannot be negative")
    @Max(value = 5, message = "Stops cannot exceed 5")
    private Integer stops = 0;

    private FlightStatus status = FlightStatus.SCHEDULED;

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

    public BigDecimal getBasePrice() { return basePrice; }
    public void setBasePrice(BigDecimal basePrice) { this.basePrice = basePrice; }

    public BigDecimal getBusinessPrice() { return businessPrice; }
    public void setBusinessPrice(BigDecimal businessPrice) { this.businessPrice = businessPrice; }

    public BigDecimal getFirstClassPrice() { return firstClassPrice; }
    public void setFirstClassPrice(BigDecimal firstClassPrice) { this.firstClassPrice = firstClassPrice; }

    public Integer getTotalSeats() { return totalSeats; }
    public void setTotalSeats(Integer totalSeats) { this.totalSeats = totalSeats; }

    public String getAircraftType() { return aircraftType; }
    public void setAircraftType(String aircraftType) { this.aircraftType = aircraftType; }

    public Integer getStops() { return stops; }
    public void setStops(Integer stops) { this.stops = stops; }

    public FlightStatus getStatus() { return status; }
    public void setStatus(FlightStatus status) { this.status = status; }
}
