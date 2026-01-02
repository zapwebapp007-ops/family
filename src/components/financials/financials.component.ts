import { Component, inject, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../services/database.service';
import * as d3 from 'd3';

@Component({
  selector: 'app-financials',
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <h1 class="text-3xl font-bold text-white">Family Bank</h1>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Budget Pie Chart -->
        <div class="glass-panel p-6 rounded-3xl flex flex-col items-center">
            <h2 class="text-xl font-bold text-white mb-4 w-full text-left">Expenses Breakdown</h2>
            <div #pieContainer class="w-full h-64 flex justify-center"></div>
        </div>

        <!-- Goals -->
        <div class="glass-panel p-6 rounded-3xl">
            <h2 class="text-xl font-bold text-white mb-4">Savings Goals</h2>
            <div class="space-y-4">
                @for (item of savingsGoals(); track item.id) {
                    <div class="bg-slate-800/50 p-4 rounded-xl">
                        <div class="flex justify-between text-sm mb-1">
                            <span class="text-white font-bold">{{ item.title }}</span>
                            <span class="text-emerald-400 font-mono">\${{ item.amount }}</span>
                        </div>
                        <div class="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                            <!-- Mock progress of 60% for demo -->
                            <div class="bg-emerald-500 h-full rounded-full w-[60%]"></div>
                        </div>
                    </div>
                }
            </div>
        </div>
      </div>

      <!-- Recent Transactions List -->
      <div class="glass-panel p-6 rounded-3xl">
          <h2 class="text-xl font-bold text-white mb-4">Recent Transactions</h2>
          <table class="w-full text-left text-sm text-gray-400">
            <thead class="text-xs uppercase bg-white/5 text-gray-300">
                <tr>
                    <th class="px-4 py-3 rounded-l-lg">Type</th>
                    <th class="px-4 py-3">Description</th>
                    <th class="px-4 py-3 text-right rounded-r-lg">Amount</th>
                </tr>
            </thead>
            <tbody>
                @for (item of db.financials(); track item.id) {
                    <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td class="px-4 py-3">
                            <span class="px-2 py-1 rounded text-xs font-bold"
                            [class.bg-red-500]="item.type === 'EXPENSE'"
                            [class.bg-emerald-500]="item.type === 'INCOME'"
                            [class.text-white]="true">
                                {{ item.type }}
                            </span>
                        </td>
                        <td class="px-4 py-3 text-white">{{ item.title }}</td>
                        <td class="px-4 py-3 text-right font-mono" [class.text-white]="true">
                            {{ item.type === 'EXPENSE' ? '-' : '+' }}\${{ item.amount }}
                        </td>
                    </tr>
                }
            </tbody>
          </table>
      </div>
    </div>
  `
})
export class FinancialsComponent implements AfterViewInit {
  db = inject(DatabaseService);
  @ViewChild('pieContainer') pieContainer!: ElementRef;

  savingsGoals() {
    return this.db.financials().filter(f => f.type === 'SAVINGS_GOAL');
  }

  ngAfterViewInit() {
    this.createPieChart();
  }

  createPieChart() {
    if (!this.pieContainer) return;

    const data = this.db.financials().filter(f => f.type === 'EXPENSE');
    const width = 300;
    const height = 300;
    const radius = Math.min(width, height) / 2;

    const svg = d3.select(this.pieContainer.nativeElement)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    const color = d3.scaleOrdinal()
      .domain(data.map(d => d.title))
      .range(['#ef4444', '#f97316', '#8b5cf6', '#ec4899']);

    const pie = d3.pie<any>()
      .value(d => d.amount);

    const arc = d3.arc<any>()
      .innerRadius(radius * 0.5) // Donut
      .outerRadius(radius * 0.9);

    const arcs = svg.selectAll('arc')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (d: any) => color(d.data.title) as string)
      .attr('stroke', '#1e1b4b')
      .style('stroke-width', '2px');

    // Add labels if needed, or simple legend
  }
}