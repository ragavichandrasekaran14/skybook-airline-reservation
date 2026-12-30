package com.example.filght.dto;

import com.example.filght.bean.Passenger;

public class PassengerDto {
    private Long id;
    private String firstName;
    private String lastName;
    private Integer age;
    private String gender;
    private String idProofNumber;
    private Long seatId;
    private String seatNumber;
    private String seatClass;
    private String seatType;

    public static PassengerDto fromEntity(Passenger passenger) {
        PassengerDto dto = new PassengerDto();
        dto.setId(passenger.getId());
        dto.setFirstName(passenger.getFirstName());
        dto.setLastName(passenger.getLastName());
        dto.setAge(passenger.getAge());
        dto.setGender(passenger.getGender());
        dto.setIdProofNumber(passenger.getIdProofNumber());
        dto.setSeatNumber(passenger.getSeatNumber());
        if (passenger.getSeat() != null) {
            dto.setSeatId(passenger.getSeat().getId());
            dto.setSeatClass(passenger.getSeat().getSeatClass().name());
            dto.setSeatType(passenger.getSeat().getSeatType().name());
        }
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getIdProofNumber() { return idProofNumber; }
    public void setIdProofNumber(String idProofNumber) { this.idProofNumber = idProofNumber; }

    public Long getSeatId() { return seatId; }
    public void setSeatId(Long seatId) { this.seatId = seatId; }

    public String getSeatNumber() { return seatNumber; }
    public void setSeatNumber(String seatNumber) { this.seatNumber = seatNumber; }

    public String getSeatClass() { return seatClass; }
    public void setSeatClass(String seatClass) { this.seatClass = seatClass; }

    public String getSeatType() { return seatType; }
    public void setSeatType(String seatType) { this.seatType = seatType; }
}
