"use client";
import { getDoctors } from "@/services/doctor.services";
import { IDoctor } from "@/types/doctor.type.type";
import { useQuery } from "@tanstack/react-query";
import React from "react";

const DoctorList = () => {
  const { data } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => getDoctors(""),
  });

  return (
    <div>
      {data?.data.map((doctor: IDoctor) => (
        <div key={doctor.id}>{doctor.name}</div>
      ))}
    </div>
  );
};

export default DoctorList;
