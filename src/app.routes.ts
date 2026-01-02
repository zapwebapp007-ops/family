import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { QuestBoardComponent } from './components/quest-board/quest-board.component';
import { FinancialsComponent } from './components/financials/financials.component';
import { LeaderboardComponent } from './components/leaderboard/leaderboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'quests', component: QuestBoardComponent },
  { path: 'financials', component: FinancialsComponent },
  { path: 'leaderboard', component: LeaderboardComponent },
];