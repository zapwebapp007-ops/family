import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { DatabaseService } from './services/database.service';
import { VoiceAssistantComponent } from './components/voice-assistant/voice-assistant.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterModule, NavbarComponent, VoiceAssistantComponent],
  template: `
    <div class="min-h-screen pb-20 md:pb-0 md:pt-20">
      <app-navbar></app-navbar>

      <!-- Daily Bonus Toast -->
      @if (db.dailyBonusMessage()) {
        <div class="fixed top-4 left-1/2 transform -translate-x-1/2 z-[110] animate-bounce-in">
           <div class="glass-panel px-6 py-4 rounded-full flex items-center space-x-3 shadow-2xl border border-emerald-500/50 bg-slate-900/80">
              <div class="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-lg">🎁</div>
              <span class="text-emerald-300 font-bold tracking-wide">{{ db.dailyBonusMessage() }}</span>
           </div>
           <script>
               confetti({
                  particleCount: 50,
                  spread: 60,
                  origin: { y: 0.1 }
                });
           </script>
        </div>
      }

      <!-- User Switcher Overlay (Simulated Login) -->
      @if (!db.currentUser()) {
        <div class="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
          <div class="max-w-md w-full bg-slate-800 rounded-3xl p-8 border border-white/10 shadow-2xl">
            <h2 class="text-2xl font-bold text-center mb-6">Who is playing?</h2>

             <!-- Demo Admin Button -->
            <button 
                (click)="loginAsAdmin()" 
                class="w-full mb-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl shadow-lg transform hover:scale-[1.02] transition-all flex items-center justify-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11.536 9.636 14.636 6.536 18.89 10.79A4 4 0 0119 8a2 2 0 012-2h2a2 2 0 012 2v1a2 2 0 01-2 2h-2a2 2 0 01-2-2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                <span>Demo Admin Login</span>
            </button>

            <div class="grid grid-cols-1 gap-4">
              @for (user of db.users(); track user.id) {
                <button 
                  (click)="db.setCurrentUser(user.id)"
                  class="flex items-center space-x-4 p-4 rounded-xl bg-slate-700/50 hover:bg-indigo-600 transition-all group">
                  <img [src]="user.avatar" class="w-12 h-12 rounded-full bg-white border-2 border-indigo-500" alt="">
                  <div class="text-left flex-1">
                    <h3 class="font-bold text-lg text-white group-hover:text-white">{{ user.name }}</h3>
                    <span class="text-sm text-gray-400 group-hover:text-indigo-200">{{ user.role }}</span>
                  </div>
                  <div class="text-emerald-400 font-bold group-hover:text-white">{{ user.points }} XP</div>
                </button>
              }
            </div>
          </div>
        </div>
      }

      <main class="max-w-7xl mx-auto px-4 py-6">
        <router-outlet></router-outlet>
      </main>

      <!-- Global Voice Assistant Floating Button -->
      <app-voice-assistant></app-voice-assistant>
    </div>
  `,
  styles: [`
    @keyframes bounce-in {
      0% { transform: translate(-50%, -100%); opacity: 0; }
      60% { transform: translate(-50%, 10%); opacity: 1; }
      100% { transform: translate(-50%, 0); }
    }
    .animate-bounce-in {
      animation: bounce-in 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }
  `]
})
export class AppComponent {
  db = inject(DatabaseService);

  loginAsAdmin() {
    const admin = this.db.users().find(u => u.role === 'PARENT');
    if (admin) {
        this.db.setCurrentUser(admin.id);
    }
  }
}