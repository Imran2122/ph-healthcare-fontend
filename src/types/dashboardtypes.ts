export interface NavItems {
  title: string;
  href: string;
  icon: string;
}

export interface NavSection {
  title?: string;
  items: NavItems[];
}

export interface pieChartData {
  status: string;
  count: number;
}

export interface BarChartData {
  month: Date | string;
  count: number;
}

export interface IAdminDashboardData {
  appointmentCount: number;
  patientCount: number;
  doctorCount: number;
  adminCount: number;
  supperAdminCount: number;
  paymentCount: number;
  userCount: number;
  totalRevenue: number;
  barChartData: BarChartData[];
  pieChartData: pieChartData[];
}
