import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AiService } from '../../services/ai.service';

@Component({
  selector: 'app-voice-assistant',
  imports: [CommonModule],
  template: `
    <!-- Error Message -->
    @if (errorMessage()) {
      <div class="fixed bottom-44 right-4 md:bottom-28 md:right-8 z-50 bg-red-600 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-lg animate-fade-in-up">
        {{ errorMessage() }}
      </div>
    }

    <!-- FAB Button -->
    <button 
      (click)="toggleListening()"
      [disabled]="!micSupport()"
      [class.animate-pulse]="isListening()"
      [title]="micSupport() ? 'Use Voice Assistant' : 'Microphone not supported'"
      class="fixed bottom-24 right-4 md:bottom-8 md:right-8 w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-2xl flex items-center justify-center z-50 hover:scale-105 transition-transform disabled:bg-gray-500 disabled:from-gray-500 disabled:to-gray-600 disabled:cursor-not-allowed">
      @if (isProcessing()) {
        <svg class="animate-spin h-8 w-8 text-white" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      } @else if (isListening()) {
        <div class="flex space-x-1 items-center justify-center h-full">
            <div class="w-1 h-4 bg-white animate-[bounce_1s_infinite]"></div>
            <div class="w-1 h-6 bg-white animate-[bounce_1.2s_infinite]"></div>
            <div class="w-1 h-4 bg-white animate-[bounce_1s_infinite]"></div>
        </div>
      } @else {
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      }
    </button>
  `,
  styles: [`
    @keyframes fade-in-up {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    .animate-fade-in-up {
      animation: fade-in-up 0.3s ease-out forwards;
    }
  `]
})
export class VoiceAssistantComponent implements OnInit {
  ai = inject(AiService);
  isListening = signal(false);
  isProcessing = signal(false);
  errorMessage = signal<string | null>(null);
  micSupport = signal(false);
  
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];

  ngOnInit() {
    this.micSupport.set(!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia));
  }

  async toggleListening() {
    if (this.isListening()) {
      this.stopRecording();
    } else {
      await this.startRecording();
    }
  }

  private async startRecording() {
    this.errorMessage.set(null); // Clear previous errors
    if (!this.micSupport()) {
        this.showError('Microphone not supported by this browser.');
        return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = async () => {
        this.isListening.set(false);
        this.isProcessing.set(true);
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        await this.processAudio(audioBlob);
        this.isProcessing.set(false);
      };

      this.mediaRecorder.start();
      this.isListening.set(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      let message = 'Could not access microphone.';
      if (err instanceof DOMException) {
          switch(err.name) {
              case 'NotFoundError':
              case 'DevicesNotFoundError':
                  message = 'No microphone was found.';
                  break;
              case 'NotAllowedError':
              case 'PermissionDeniedError':
                  message = 'Microphone permission denied.';
                  break;
              case 'NotReadableError':
                  message = 'Microphone is already in use.';
                  break;
          }
      }
      this.showError(message);
    }
  }

  private stopRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  }

  private async processAudio(blob: Blob) {
    // Convert Blob to Base64
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      const responseText = await this.ai.processVoiceCommand(base64Data);
      this.speak(responseText);
    };
  }

  private speak(text: string) {
    const utterance = new SpeechSynthesisUtterance(text);
    // Try to find a nice voice
    const voices = window.speechSynthesis.getVoices();
    const friendlyVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Samantha'));
    if (friendlyVoice) utterance.voice = friendlyVoice;
    
    window.speechSynthesis.speak(utterance);
  }

  private showError(message: string) {
      this.errorMessage.set(message);
      setTimeout(() => this.errorMessage.set(null), 4000);
  }
}