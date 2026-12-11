import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dashboard } from '../../services/dashboard';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule, ChartModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss',
})
export class AdminDashboard implements OnInit {
  staffTotals = { therapists: 0, bar: 0, clients: 0 };
  inventoryTotals = { spa: { total_items: 0, total_units: 0, total_value: 0 }, cafe: { total_items: 0, total_units: 0, total_value: 0 } };
  maintenanceTotals = { total: 0, this_month: 0 };

  // Variables para las Gráficas
  clientsChartData: any;
  clientsChartOptions: any;

  topServicesChartData: any;
  topMenuChartData: any;
  chartOptions: any;

  constructor(private dashboardService: Dashboard) { }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    // 1. Cargar Cards de Staff
    this.dashboardService.getStaffTotals().subscribe(res => {
      this.staffTotals = res.data;
    });

    // 2. Cargar Cards de Inventario
    this.dashboardService.getInventoryTotals().subscribe(res => {
      this.inventoryTotals = res.data;
    });

    // 3. Cargar Cards de Mantenimiento
    this.dashboardService.getMaintenanceTotals().subscribe(res => {
      this.maintenanceTotals = res.data;
    });

    // 4. Gráfica de Clientes por Mes
    this.dashboardService.getClientsByMonth().subscribe(res => {
      const labels = res.data.map((item: any) => item.month);
      const data = res.data.map((item: any) => item.total);

      this.clientsChartData = {
        labels: labels,
        datasets: [
          {
            label: 'Nuevos Clientes/Miembros',
            data: data,
            fill: false,
            borderColor: '#6A7A5D', // Verde Oasis
            tension: 0.4,
            backgroundColor: '#6A7A5D'
          }
        ]
      };

      this.clientsChartOptions = {
        plugins: { legend: { labels: { color: '#4A3E31' } } },
        scales: {
          x: { ticks: { color: '#4A3E31' }, grid: { color: '#E8E4D9' } },
          y: { ticks: { color: '#4A3E31' }, grid: { color: '#E8E4D9' } }
        }
      };
    });

    // 5. Gráfica Top Servicios
    this.dashboardService.getTopServices().subscribe(res => {
      this.topServicesChartData = {
        labels: res.data.map((item: any) => item.name),
        datasets: [
          {
            data: res.data.map((item: any) => item.total),
            backgroundColor: ['#6A7A5D', '#8C7B67', '#A39B8B'],
            hoverBackgroundColor: ['#4D5A43', '#6B5D4D', '#8A8273']
          }
        ]
      };
    });

    // 6. Gráfica Top Menú (Unidades vendidas)
    this.dashboardService.getTopMenu().subscribe(res => {
      this.topMenuChartData = {
        labels: res.data.map((item: any) => item.name),
        datasets: [
          {
            label: 'Unidades Vendidas',
            data: res.data.map((item: any) => item.total_quantity),
            backgroundColor: '#8C7B67', // Café claro
            hoverBackgroundColor: '#4A3E31'
          }
        ]
      };

      this.chartOptions = {
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#4A3E31' }, grid: { display: false } },
          y: { ticks: { color: '#4A3E31' }, grid: { color: '#E8E4D9' } }
        }
      };
    });
  }
}
