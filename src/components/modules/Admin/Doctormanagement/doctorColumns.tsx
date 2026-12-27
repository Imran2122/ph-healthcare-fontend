import DateCell from "@/components/shared/cell/DateCell";
import StatusBadgeCell from "@/components/shared/cell/StatusBadgeCell";
import UserInformationCell from "@/components/shared/cell/UserInformationCell";
import { Badge } from "@/components/ui/badge";

import { IDoctor } from "@/types/doctor.type.type";
import type { ColumnDef } from "@tanstack/react-table";
import { Star } from "lucide-react";
export const doctorColumns: ColumnDef<IDoctor>[] = [
  {
    id: "name",
    accessorKey: "name",
    header: "Doctor",
    cell: ({ row }) => (
      <UserInformationCell
        name={row.original.name}
        email={row.original.email}
        profilePhoto={row.original.profilePhoto}
      />
    ),
  },
  {
    id: "specialties",
    accessorKey: "specialties",
    header: "Specialties",
    enableSorting: false,
    cell: ({ row }) => {
      const specialties = row.original.specialties;
      if (!specialties || specialties.length === 0) {
        return (
          <span className="text-xl text-shadow-muted-foreground">
            No Specialities
          </span>
        );
      }
      return (
        <div>
          {specialties.map(({ specialty }, id) => {
            const title = specialty.title || "N/A";

            return (
              <Badge variant={"secondary"} key={id}>
                {title}
              </Badge>
            );
          })}
        </div>
      );
    },
  },
  {
    id: "contactNumber",
    accessorKey: "contactNumber",
    header: "contact Number",
    cell: ({ row }) => (
      <span className="text-sm font-medium">
        {row.original.contactNumber || "N/A"}
      </span>
    ),
  },
  {
    id: "experience",
    accessorKey: "experience",
    header: "Experience",
    cell: ({ row }) => {
      return (
        <span className="text-sm font-medium">
          {row.original.experience ?? 0} years
        </span>
      );
    },
  },
  //appoint
  {
    id: "appointmentFee",
    accessorKey: "appointmentFee",
    header: "AppointmentFee",
    cell: ({ row }) => {
      return (
        <span className="text-sm font-medium">
          {row.original.appointmentFee.toFixed(2) || "N/A"}
        </span>
      );
    },
  },

  {
    id: "averageRating",
    accessorKey: "averageRating",
    header: "Rating",
    cell: ({ row }) => {
      return (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />

          <span className="text-sm font-medium">
            {row.original.averageRating?.toFixed(1) ?? "0.0"}
          </span>
        </div>
      );
    },
  },

  {
    id: "gender",
    accessorKey: "gender",
    header: "Gender",
    cell: ({ row }) => {
      return (
        <span className="text-sm font-medium">
          {row.original.gender.toLowerCase()}
        </span>
      );
    },
  },

  {
    id: "createdAt",
    accessorKey: "createdAt",
    header: "Joined on",
    cell: ({ row }) => {
      return (
        <DateCell
          date={row.original.createdAt}
          formatString="MMM dd,yyyy"
        ></DateCell>
      );
    },
  },

  {
    id: "status",
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      return (
        <StatusBadgeCell status={row.original.user.status}></StatusBadgeCell>
      );
    },
  },
];
