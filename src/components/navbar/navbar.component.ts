import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DatabaseService } from '../../services/database.service';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="fixed bottom-0 w-full z-50 md:top-0 md:bottom-auto glass-panel md:rounded-b-2xl border-t md:border-t-0 border-white/10">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex items-center justify-between h-16">
          
          <!-- Logo (Hidden on mobile mostly, simplified) -->
          <div class="hidden md:flex items-center space-x-2">
            <div class="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
              <span class="text-white font-bold">FQ</span>
            </div>
            <span class="font-poppins font-bold text-xl text-white tracking-wide">FamilyQuest</span>
          </div>

          <!-- Mobile/Desktop Nav Links -->
          <div class="flex w-full md:w-auto justify-around md:space-x-8">
            <a routerLink="/dashboard" routerLinkActive="text-emerald-400" class="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 text-gray-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span class="text-xs md:text-sm font-medium">Dashboard</span>
            </a>

            <a routerLink="/quests" routerLinkActive="text-emerald-400" class="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 text-gray-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              <span class="text-xs md:text-sm font-medium">Missions</span>
            </a>

            <a routerLink="/leaderboard" routerLinkActive="text-emerald-400" class="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 text-gray-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span class="text-xs md:text-sm font-medium">Rankings</span>
            </a>

            <a routerLink="/financials" routerLinkActive="text-emerald-400" class="flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 text-gray-400 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span class="text-xs md:text-sm font-medium">Bank</span>
            </a>
          </div>

          <!-- User Profile (Desktop) -->
          <div class="hidden md:flex items-center space-x-3">
            @if (db.currentUser()) {
              <div class="text-right">
                <p class="text-sm font-semibold text-white">{{ db.currentUser()?.name }}</p>
                <p class="text-xs text-emerald-400">{{ db.currentUser()?.points }} XP</p>
              </div>
              <img [src]="db.currentUser()?.avatar" class="w-10 h-10 rounded-full border-2 border-indigo-500 bg-white" alt="Avatar">
              <button (click)="db.logout()" class="p-2 text-gray-400 hover:text-red-400 transition-colors" title="Logout">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            }
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  db = inject(DatabaseService);
}