"use client";

import AppointmentBarChart from "@/components/shared/AppointmentBarChart";
import AppointmentPieChart from "@/components/shared/AppointmentPieChart";
import StatsCard from "@/components/shared/StatsCard";
import { getDashbaordData } from "@/services/dashboard.services";
import { useQuery } from "@tanstack/react-query";

const AdminDashbaordContent = () => {
  const { data: adminDashboardData } = useQuery({
    queryKey: ["admin-Dashbaord-data"],
    queryFn: getDashbaordData,
    refetchOnWindowFocus: "always",
  });
  const data = adminDashboardData?.data;

  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">
          A summary of activity across your healthcare platform.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatsCard
          title="Total appointments"
          value={data?.appointmentCount || 0}
          iconName="CalendarDays"
          description="Appointments across the platform"
        />
        <StatsCard
          title="Total patients"
          value={data?.patientCount || 0}
          iconName="UsersRound"
          description="Patients registered on the platform"
        />
        <AppointmentPieChart data={data?.pieChartData || []} />
        <AppointmentBarChart data={data?.barChartData || []} />
      </div>
    </section>
  );
};

export default AdminDashbaordContent;
