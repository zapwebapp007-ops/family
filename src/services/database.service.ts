import { Injectable, signal, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Firestore, collection, collectionData, doc, updateDoc, addDoc, increment } from '@angular/fire/firestore';

// Types
export type UserRole = 'PARENT' | 'CHILD';

export interface User {
  id: string;
  name: string;
  points: number;
  savings: number;
  role: UserRole;
  avatar: string;
  lastLoginDate?: string; // YYYY-MM-DD
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  points: number;
  rewardType: 'XP' | 'MONEY';
  assignedTo: string | 'ALL';
  status: 'OPEN' | 'IN_PROGRESS' | 'PENDING_APPROVAL' | 'COMPLETED';
  timerDuration?: number; // minutes
  deadline?: string;
  imageUrl?: string;
  isSideQuest?: boolean;
}

export interface FinancialRecord {
  id: string;
  type: 'EXPENSE' | 'INCOME' | 'SAVINGS_GOAL';
  title: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'ACHIEVED';
  dueDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private firestore: Firestore = inject(Firestore);
  
  // State Signals (Powered by Firestore real-time streams)
  private users$ = collectionData(collection(this.firestore, 'users'), { idField: 'id' });
  private quests$ = collectionData(collection(this.firestore, 'quests'), { idField: 'id' });
  private financials$ = collectionData(collection(this.firestore, 'financials'), { idField: 'id' });

  // FIX: Provide explicit types to `toSignal` to ensure the resulting signals are correctly typed
  // as Signal<User[]>, Signal<Quest[]>, etc., instead of Signal<unknown>. This resolves errors
  // where array methods were being called on a value of type `unknown`.
  public users = toSignal<User[]>(this.users$ as any, { initialValue: [] });
  public quests = toSignal<Quest[]>(this.quests$ as any, { initialValue: [] });
  public financials = toSignal<FinancialRecord[]>(this.financials$ as any, { initialValue: [] });

  public currentUser = signal<User | null>(null);
  public dailyBonusMessage = signal<string | null>(null);

  constructor() {
    // With Firestore, data is loaded automatically.
    // NOTE: For the first run, you will need to manually create the 
    // 'users', 'quests', and 'financials' collections in your Firestore database
    // and add some documents for the app to display data.
  }

  // --- Actions ---

  setCurrentUser(userId: string) {
    let user = this.users().find((u: User) => u.id === userId) || null;
    if (!user) return;

    this.checkAndAwardDailyBonus(user);
    
    // The user object will update automatically via the Firestore stream.
    // We just need to set the local currentUser signal.
    const updatedUser = this.users().find((u: User) => u.id === userId) || null;
    this.currentUser.set(updatedUser);
  }

  logout() {
    this.currentUser.set(null);
    this.dailyBonusMessage.set(null);
  }

  private async checkAndAwardDailyBonus(user: User) {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    if (user.lastLoginDate === todayStr) {
        this.dailyBonusMessage.set(null);
        return;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let message = null;
    let pointsAwarded = 0;

    if (user.lastLoginDate === yesterdayStr) {
        pointsAwarded = 10;
        message = `🔥 Daily Streak! You earned +${pointsAwarded} XP!`;
    } else {
        pointsAwarded = 5;
        message = `👋 Welcome back! You earned +${pointsAwarded} XP.`;
    }

    const userDocRef = doc(this.firestore, 'users', user.id);
    await updateDoc(userDocRef, {
      points: increment(pointsAwarded),
      lastLoginDate: todayStr
    });

    this.dailyBonusMessage.set(message);

    if (message) {
        setTimeout(() => {
            this.dailyBonusMessage.set(null);
        }, 4000);
    }
  }

  async addQuest(questData: Omit<Quest, 'id'>) {
    await addDoc(collection(this.firestore, 'quests'), questData);
  }
  
  async acceptQuest(questId: string, userId: string) {
    const questDocRef = doc(this.firestore, 'quests', questId);
    await updateDoc(questDocRef, {
        status: 'IN_PROGRESS',
        assignedTo: userId
    });
  }

  async updateQuestStatus(questId: string, status: Quest['status']) {
    const questDocRef = doc(this.firestore, 'quests', questId);
    await updateDoc(questDocRef, { status });
    
    if (status === 'COMPLETED') {
       const quest = this.quests().find((q: Quest) => q.id === questId);
       if (quest && quest.assignedTo !== 'ALL' && quest.assignedTo) {
          this.awardPoints(quest.assignedTo, quest.points);
       }
    }
  }

  async awardPoints(userId: string, points: number) {
    const userDocRef = doc(this.firestore, 'users', userId);
    await updateDoc(userDocRef, {
      points: increment(points)
    });
  }
}