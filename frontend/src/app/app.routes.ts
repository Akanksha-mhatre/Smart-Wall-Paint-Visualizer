

import { Routes } from '@angular/router';

import { Login } from './auth/login/login';
import { Register } from './auth/register/register';
import { Dashboard } from './dashboard/dashboard';
import { Paint } from './paint/paint';
import { Projects } from './projects/projects';
import { SavedDesigns } from './saved-designs/saved-designs';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'dashboard', component: Dashboard },
  { path: 'paint', component: Paint },
  { path: 'projects', component: Projects },
  { path: 'saved-designs', component: SavedDesigns }
];
