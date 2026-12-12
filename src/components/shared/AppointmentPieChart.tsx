import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Cell, Legend, Pie, ResponsiveContainer, Tooltip } from "recharts";
import { pieChartData } from "@/types/dashboardtypes";


interface AppontMeentPieChartProps {
  data: pieChartData[];
  tittle?: string;
  description?: string;
}

const CHART_COLORS = [
  "oklch(0.646 0.222 41.116)", // chart-1 - orange
  "oklch(0.6 0.118 184.704)", // chart-2 - teal
  "oklch(0.398 0.07 227.392)", // chart-3 - blue
  "oklch(0.828 0.189 84.429)", // chart-4 - lime
  "oklch(0.769 0.188 70.08)", // chart-5 - orange variant
];

const AppointmentPieChart = ({
  data,
  tittle,
  description,
}: AppontMeentPieChartProps) => {
  if (!data || !Array.isArray(data)) {
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>{tittle}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-center h-75">
        <p className="text-sm text-muted-foreground">
          No appointment data Available to display the chart
        </p>
      </CardContent>
    </Card>;
  }

  const formattedData = data.map((item) => ({
    name: item.status
      .replace(/_/g, " ") // Replace underscores with spaces for better readability
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase()), // Capitalize the first letter of each word
    value: Number(item.count),
  }));

  if (
    !formattedData.length ||
    formattedData.every((item) => item.value === 0)
  ) {
    return (
      <Card className="col-span-2">
        <CardHeader>
          <CardTitle>{tittle}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-75">
          <p className="text-sm text-muted-foreground">
            No appointment data Available to display the chart
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>{tittle}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <Pie
            data={formattedData}
            cx="50%"
            cy="50%"
            outerRadius={80}
            dataKey={"value"}
          >
            {formattedData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={CHART_COLORS[index % CHART_COLORS.length]}
              ></Cell>
            ))}
          </Pie>
          <Tooltip></Tooltip>
          <Legend />
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

export default AppointmentPieChart;
