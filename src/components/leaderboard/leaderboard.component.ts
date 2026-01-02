import { Component, inject, ElementRef, ViewChild, AfterViewInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../services/database.service';
import * as d3 from 'd3';

@Component({
  selector: 'app-leaderboard',
  imports: [CommonModule],
  template: `
    <div class="space-y-6">
      <h1 class="text-3xl font-bold text-white">Family Rankings</h1>
      
      <!-- Chart Container -->
      <div class="glass-panel p-6 rounded-3xl">
        <h2 class="text-xl font-bold text-white mb-4">Weekly XP</h2>
        <div class="w-full h-64" #chartContainer></div>
      </div>

      <!-- List View -->
      <div class="space-y-3">
        @for (user of sortedUsers(); track user.id; let i = $index) {
          <div class="glass-panel p-4 rounded-2xl flex items-center space-x-4 border border-transparent hover:border-indigo-500/50 transition-colors">
            <div class="w-8 text-center font-bold text-xl" 
               [class.text-yellow-400]="i === 0"
               [class.text-gray-400]="i > 0">
               #{{ i + 1 }}
            </div>
            <img [src]="user.avatar" class="w-12 h-12 rounded-full bg-white border-2 border-indigo-500" alt="">
            <div class="flex-1">
              <h3 class="font-bold text-white">{{ user.name }}</h3>
              <div class="w-full bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                <div class="bg-emerald-400 h-full rounded-full" [style.width.%]="(user.points / maxPoints()) * 100"></div>
              </div>
            </div>
            <div class="font-mono text-emerald-400 font-bold text-xl">{{ user.points }} XP</div>
          </div>
        }
      </div>
    </div>
  `
})
export class LeaderboardComponent implements AfterViewInit {
  db = inject(DatabaseService);
  
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  constructor() {
    effect(() => {
        // Redraw when users change
        if (this.db.users().length > 0 && this.chartContainer) {
            this.createChart();
        }
    });
  }

  ngAfterViewInit() {
    this.createChart();
    window.addEventListener('resize', () => this.createChart());
  }

  sortedUsers() {
    return [...this.db.users()].sort((a, b) => b.points - a.points);
  }

  maxPoints() {
    return Math.max(...this.db.users().map(u => u.points), 1);
  }

  createChart() {
    if (!this.chartContainer) return;
    
    const element = this.chartContainer.nativeElement;
    d3.select(element).selectAll('*').remove(); // Clear previous

    const data = this.sortedUsers();
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const width = element.clientWidth - margin.left - margin.right;
    const height = element.clientHeight - margin.top - margin.bottom;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .range([0, width])
      .padding(0.3)
      .domain(data.map(d => d.name));

    const y = d3.scaleLinear()
      .range([height, 0])
      .domain([0, d3.max(data, d => d.points) || 100]);

    // Bars
    svg.selectAll('.bar')
      .data(data)
      .enter().append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.name)!)
      .attr('width', x.bandwidth())
      .attr('y', d => y(d.points))
      .attr('height', d => height - y(d.points))
      .attr('rx', 6)
      .attr('fill', '#818cf8'); // Indigo-400

    // Axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('class', 'text-xs text-gray-400 font-medium')
      .style('fill', '#9ca3af');

    svg.select('.domain').remove(); // Hide axis line
    svg.selectAll('.tick line').remove();
  }
}