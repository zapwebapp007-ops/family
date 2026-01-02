import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseService } from '../../services/database.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterModule],
  template: `
    <div class="space-y-6 animate-fade-in">
      <!-- Header -->
      <header class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-3xl font-bold text-white mb-1">
            Good {{ timeOfDay() }}, {{ db.currentUser()?.name }}! 
          </h1>
          <p class="text-gray-400">Ready to level up today?</p>
        </div>
      </header>

      <!-- Stats Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="glass-panel p-5 rounded-3xl relative overflow-hidden group">
            <div class="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl group-hover:bg-indigo-500/30 transition-all"></div>
            <p class="text-sm text-gray-400 mb-1">Total XP</p>
            <h3 class="text-2xl font-bold text-white">{{ db.currentUser()?.points }}</h3>
        </div>
        
        <div class="glass-panel p-5 rounded-3xl relative overflow-hidden group">
            <div class="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/20 rounded-full blur-xl group-hover:bg-emerald-500/30 transition-all"></div>
            <p class="text-sm text-gray-400 mb-1">Savings</p>
            <h3 class="text-2xl font-bold text-emerald-400">\${{ db.currentUser()?.savings }}</h3>
        </div>

        <div class="glass-panel p-5 rounded-3xl relative overflow-hidden group">
            <div class="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/20 rounded-full blur-xl group-hover:bg-orange-500/30 transition-all"></div>
            <p class="text-sm text-gray-400 mb-1">Active Quests</p>
            <h3 class="text-2xl font-bold text-orange-400">{{ activeQuestsCount() }}</h3>
        </div>

        <div class="glass-panel p-5 rounded-3xl relative overflow-hidden group">
            <div class="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/20 rounded-full blur-xl group-hover:bg-purple-500/30 transition-all"></div>
            <p class="text-sm text-gray-400 mb-1">Weekly Rank</p>
            <h3 class="text-2xl font-bold text-purple-400">#1</h3>
        </div>
      </div>

      <!-- Quick Actions / Highlights -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        
        <!-- Active Quest Spotlight -->
        <section>
          <div class="flex items-center justify-between mb-4">
             <h2 class="text-xl font-bold text-white">Priority Missions</h2>
             <a routerLink="/quests" class="text-sm text-indigo-400 hover:text-indigo-300">View All</a>
          </div>
          
          <div class="space-y-3">
            @for (quest of priorityQuests(); track quest.id) {
              <div class="glass-panel p-4 rounded-2xl flex items-center space-x-4 hover:bg-white/5 transition-colors cursor-pointer border-l-4 border-l-indigo-500">
                <div class="flex-shrink-0 w-12 h-12 rounded-xl bg-indigo-900/50 flex items-center justify-center text-2xl">
                    🎯
                </div>
                <div class="flex-1">
                  <h4 class="font-bold text-white">{{ quest.title }}</h4>
                  <p class="text-xs text-gray-400">{{ quest.points }} XP • {{ quest.timerDuration }}m</p>
                </div>
                <button class="px-3 py-1 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-full transition-colors">
                  Start
                </button>
              </div>
            }
            @if (priorityQuests().length === 0) {
                <div class="glass-panel p-8 rounded-2xl text-center text-gray-400">
                    No active missions! Enjoy your free time.
                </div>
            }
          </div>
        </section>

        <!-- Family Updates / Feed -->
        <section>
          <h2 class="text-xl font-bold text-white mb-4">Family Feed</h2>
          <div class="glass-panel p-6 rounded-3xl h-full min-h-[200px]">
             <div class="space-y-4">
                 <div class="flex items-start space-x-3">
                    <div class="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs">🎉</div>
                    <div>
                        <p class="text-sm text-gray-300"><span class="font-bold text-white">Mom</span> completed <span class="text-indigo-300">Grocery Run</span>.</p>
                        <span class="text-xs text-gray-500">2 hours ago</span>
                    </div>
                 </div>
                 <div class="flex items-start space-x-3">
                    <div class="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs">📢</div>
                    <div>
                        <p class="text-sm text-gray-300"><span class="font-bold text-white">Dad</span> added a new quest: <span class="text-indigo-300">Wash Car</span>.</p>
                        <span class="text-xs text-gray-500">5 hours ago</span>
                    </div>
                 </div>
             </div>
          </div>
        </section>

      </div>
    </div>
  `
})
export class DashboardComponent {
  db = inject(DatabaseService);

  timeOfDay() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Morning';
    if (hour < 18) return 'Afternoon';
    return 'Evening';
  }

  activeQuestsCount() {
    return this.db.quests().filter(q => q.status === 'IN_PROGRESS' || q.status === 'OPEN').length;
  }

  priorityQuests() {
    // Show top 3 open/in-progress quests
    return this.db.quests()
        .filter(q => q.status === 'OPEN' || q.status === 'IN_PROGRESS')
        .slice(0, 3);
  }
}