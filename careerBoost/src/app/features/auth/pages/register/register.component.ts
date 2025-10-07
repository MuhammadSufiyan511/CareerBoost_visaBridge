import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  // styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = false;
  error = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['job_seeker', [Validators.required]],
      phone: [''],
      companyName: ['']
    });

    // Add conditional validation for company name
    this.registerForm.get('role')?.valueChanges.subscribe(role => {
      const companyNameControl = this.registerForm.get('companyName');
      if (role === 'employer') {
        companyNameControl?.setValidators([Validators.required]);
      } else {
        companyNameControl?.clearValidators();
      }
      companyNameControl?.updateValueAndValidity();
    });
  }

  get f() {
    return this.registerForm.controls;
  }

  get isEmployer(): boolean {
    return this.registerForm.get('role')?.value === 'employer';
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    this.error = '';

    this.authService.register(this.registerForm.value).subscribe({
      next: (response) => {
        const user = response.user;
        // Redirect based on role
        if (user.role === 'employer') {
          this.router.navigate(['/employer/dashboard']);
        } else {
          this.router.navigate(['/job-seeker/dashboard']);
        }
      },
      error: (err) => {
        this.error = err.message || 'Registration failed. Please try again.';
        this.loading = false;
      }
    });
  }
}