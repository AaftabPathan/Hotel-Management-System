import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // Signal containing 'dark' or 'light'
  themeSignal = signal<string>(localStorage.getItem('theme') || 'light');

  constructor() {
    // Reactively apply class when signal changes
    effect(() => {
      const mode = this.themeSignal();
      localStorage.setItem('theme', mode);
      
      const body = document.body;
      if (mode === 'dark') {
        body.classList.add('dark');
        body.style.backgroundColor = '#121212';
      } else {
        body.classList.remove('dark');
        body.style.backgroundColor = '#F8F6F4';
      }
    });
  }

  toggleTheme(): void {
    this.themeSignal.update(t => t === 'dark' ? 'light' : 'dark');
  }

  isDark(): boolean {
    return this.themeSignal() === 'dark';
  }
}
