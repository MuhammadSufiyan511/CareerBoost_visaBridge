import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  imports: [CommonModule],
  // styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  // Statistics for the stats section
  stats = [
    { value: '10K+', label: 'Active Jobs' },
    { value: '5K+', label: 'Companies' },
    { value: '50K+', label: 'Job Seekers' },
    { value: '1K+', label: 'Successful Hires' },
  ];

  // Features for the "Why Choose CareerBoost" section
  features = [
    {
      icon: '💼',
      title: 'Top Employers',
      description: 'Connect with reputable companies across various industries.',
    },
    {
      icon: '⚡',
      title: 'Fast Applications',
      description: 'Apply to your dream job in just a few clicks with optimized workflows.',
    },
    {
      icon: '🎯',
      title: 'Personalized Matches',
      description: 'Get job recommendations tailored to your skills and experience.',
    },
    {
      icon: '📈',
      title: 'Career Growth',
      description: 'Access resources to help you learn, grow, and succeed in your career.',
    },
  ];
}
