import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DatabaseService, Quest } from '../../services/database.service';
import { AiService } from '../../services/ai.service';
import { FormsModule } from '@angular/forms';

declare var confetti: any;

@Component({
  selector: 'app-quest-board',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      
      <!-- Generator Header (Parent Only) -->
      @if (db.currentUser()?.role === 'PARENT') {
        <div class="glass-panel p-6 rounded-3xl border border-indigo-500/30 bg-gradient-to-r from-indigo-900/40 to-slate-900/40">
          <h2 class="text-xl font-bold text-white mb-3 flex items-center">
            <span class="mr-2">✨</span> AI Mission Generator
          </h2>
          <div class="flex gap-2">
            <input 
              [(ngModel)]="prompt" 
              (keyup.enter)="generateMission()"
              placeholder="e.g., Clean the kitchen..."
              class="flex-1 bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
            >
            <button 
              (click)="generateMission()"
              [disabled]="isGenerating()"
              class="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center">
              @if (isGenerating()) {
                <svg class="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              } @else {
                Create
              }
            </button>
          </div>
        </div>
      }

      <!-- Kanban Columns -->
      <div class="flex overflow-x-auto pb-4 gap-6 no-scrollbar">
        
        <!-- Column: Open -->
        <div class="min-w-[300px] w-full md:w-1/3 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-bold text-gray-400 uppercase tracking-wider text-sm">Available Missions</h3>
            <span class="bg-gray-700 text-gray-300 text-xs px-2 py-1 rounded-full">{{ getQuestsByStatus('OPEN').length }}</span>
          </div>
          
          @for (quest of getQuestsByStatus('OPEN'); track quest.id) {
            <div class="glass-panel p-4 rounded-2xl group hover:border-indigo-500/50 transition-all cursor-pointer relative overflow-hidden">
               <div class="flex justify-between items-start mb-2">
                 <h4 class="font-bold text-white text-lg">{{ quest.title }}</h4>
                 <span class="text-emerald-400 font-bold text-sm">+{{ quest.points }} XP</span>
               </div>
               <p class="text-gray-400 text-sm mb-4 line-clamp-2">{{ quest.description }}</p>
               
               <div class="flex items-center justify-between">
                 <div class="flex items-center space-x-2 text-xs text-gray-500">
                    <span>⏱ {{ quest.timerDuration }}m</span>
                 </div>
                 @if (db.currentUser()?.role === 'CHILD' || db.currentUser()?.role === 'PARENT') {
                    <button (click)="acceptQuest(quest.id)" class="px-3 py-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white rounded-lg text-sm font-medium transition-colors">
                        Accept
                    </button>
                 }
               </div>
            </div>
          }
        </div>

        <!-- Column: In Progress -->
        <div class="min-w-[300px] w-full md:w-1/3 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-bold text-orange-400 uppercase tracking-wider text-sm">In Progress</h3>
            <span class="bg-orange-900/30 text-orange-300 text-xs px-2 py-1 rounded-full">{{ getQuestsByStatus('IN_PROGRESS').length }}</span>
          </div>

          @for (quest of getQuestsByStatus('IN_PROGRESS'); track quest.id) {
            <div class="glass-panel p-4 rounded-2xl border-l-4 border-l-orange-500 relative">
               <h4 class="font-bold text-white mb-1">{{ quest.title }}</h4>
               <div class="flex items-center space-x-2 mb-4">
                 <img [src]="getAssigneeAvatar(quest.assignedTo)" class="w-6 h-6 rounded-full" alt="">
                 <span class="text-xs text-gray-400">{{ getAssigneeName(quest.assignedTo) }} is working on it</span>
               </div>
               
               <button (click)="markForReview(quest.id)" class="w-full py-2 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-colors text-sm">
                 Mark Complete
               </button>
            </div>
          }
        </div>

        <!-- Column: Review -->
        <div class="min-w-[300px] w-full md:w-1/3 space-y-4">
          <div class="flex items-center justify-between mb-2">
            <h3 class="font-bold text-purple-400 uppercase tracking-wider text-sm">Review</h3>
            <span class="bg-purple-900/30 text-purple-300 text-xs px-2 py-1 rounded-full">{{ getQuestsByStatus('PENDING_APPROVAL').length }}</span>
          </div>

          @for (quest of getQuestsByStatus('PENDING_APPROVAL'); track quest.id) {
            <div class="glass-panel p-4 rounded-2xl border border-purple-500/30">
               <h4 class="font-bold text-white mb-2">{{ quest.title }}</h4>
               <p class="text-xs text-gray-400 mb-4">Waiting for parent approval.</p>
               
               @if (db.currentUser()?.role === 'PARENT') {
                 <div class="grid grid-cols-2 gap-2">
                   <button (click)="approveQuest(quest.id)" class="py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-bold transition-colors">
                     Approve
                   </button>
                   <button class="py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg text-sm font-bold transition-colors">
                     Reject
                   </button>
                 </div>
               } @else {
                 <div class="text-center py-2 text-sm text-gray-500 italic">
                   Waiting for Mom/Dad...
                 </div>
               }
            </div>
          }
        </div>

      </div>
    </div>
  `
})
export class QuestBoardComponent {
  db = inject(DatabaseService);
  ai = inject(AiService);
  
  prompt = '';
  isGenerating = signal(false);

  async generateMission() {
    if (!this.prompt.trim()) return;
    
    this.isGenerating.set(true);
    const result = await this.ai.generateMission(this.prompt);
    
    const newQuest: Omit<Quest, 'id'> = {
      title: result.title || this.prompt,
      description: result.description || 'Generated Quest',
      points: result.points || 50,
      rewardType: 'XP',
      assignedTo: 'ALL',
      status: 'OPEN',
      timerDuration: result.timerDuration || 10,
      imageUrl: 'https://picsum.photos/400/300?random=' + Math.random()
    };

    await this.db.addQuest(newQuest);
    this.prompt = '';
    this.isGenerating.set(false);
  }

  getQuestsByStatus(status: string) {
    return this.db.quests().filter((q: Quest) => q.status === status);
  }

  getAssigneeName(id: string) {
    return this.db.users().find((u: any) => u.id === id)?.name || 'Someone';
  }

  getAssigneeAvatar(id: string) {
    return this.db.users().find((u: any) => u.id === id)?.avatar || '';
  }

  acceptQuest(id: string) {
    const user = this.db.currentUser();
    if (user) {
      this.db.acceptQuest(id, user.id);
    }
  }

  markForReview(id: string) {
    this.db.updateQuestStatus(id, 'PENDING_APPROVAL');
  }

  approveQuest(id: string) {
    this.db.updateQuestStatus(id, 'COMPLETED');
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }
}