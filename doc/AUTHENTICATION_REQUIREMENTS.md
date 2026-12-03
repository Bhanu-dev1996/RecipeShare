# RecipeShare — Authentication Requirements

## 1. Overview
Responsive web authentication using Supabase Auth, React, Vite, JavaScript, Tailwind CSS and FastAPI token verification. Support email/password and Google OAuth. Use a minimal branded layout rather than the public navigation.

## 2. Login — `/login`
- Heading: Welcome back!
- Subtitle: Sign in to discover, cook and share your favorite recipes.
- Continue with Google; separator: or sign in with email.
- Email address: required, valid email format.
- Password: required; show/hide control.
- Remember me: optional, only if session persistence is implemented accordingly.
- Forgot password link → `/forgot-password`.
- Primary CTA: Sign in.
- Create an account link → `/register`.
- On success redirect to `/feed` or a validated internal return URL; incomplete profiles go to onboarding.
- On failure show a generic invalid credentials message; support loading, network error and unverified email states.

## 3. Create account — `/register`
- Heading: Join the food community.
- Subtitle: Create your free account and start your culinary journey.
- Sign up with Google; separator: or register with email.
- Full name: required, 2–60 characters.
- Username: unique, 3–30 characters; validate allowed characters and availability on the server.
- Email: required, valid format; avoid publicly exposing whether an account exists.
- Password: proposed minimum 8 characters; encourage longer passwords and reject common or compromised passwords where supported.
- Confirm password: must match.
- Password visibility and strength indicator.
- Required acknowledgement of Terms of Service and Privacy Policy.
- Primary CTA: Create account.
- Existing account link → `/login`.
- On success send verification email and navigate to `/check-email` in verification mode.
- After verification, complete profile setup if needed, then navigate to `/feed`.
- Google sign-up must also collect missing profile fields and required acknowledgements.

## 4. Forgot password — `/forgot-password`
- Heading: Forgot your password?
- Description: Enter your registered email address and we'll send you a password reset link.
- Email address: required, valid format.
- Primary CTA: Send reset link.
- Back to sign in → `/login`.
- On submission show a generic confirmation regardless of account existence; navigate to `/check-email` in recovery mode.
- Apply rate limiting and handle network failures without revealing account existence.

## 5. Check your email — `/check-email`
Reusable for registration verification and password recovery.
- Heading: Check your email.
- Recovery message: If an account exists for the email address you entered, you'll receive a password reset link shortly.
- Verification message: Check your inbox for a link to verify your email address.
- Back to sign in CTA.
- Resend email with cooldown and server-side rate limiting.
- Allow changing the email address by returning to the appropriate form.
- Handle expired links, delivery delays and resend failures.

## 6. Reset password — `/reset-password`
- Heading: Create a new password.
- Description: Choose a strong password to keep your RecipeShare account secure.
- New password and confirm password fields; both required.
- Show/hide password and password strength indicator.
- Apply the same password policy as registration; both values must match.
- Primary CTA: Reset password.
- Back to sign in link.
- Require a valid recovery session before enabling submission; reject expired or invalid recovery links and offer a new link.
- On success display confirmation, end the recovery session and redirect to login. Revoke other sessions where supported by the chosen security policy.

## 7. Authentication callback and onboarding
- `/auth/callback`: process supported OAuth, verification and recovery callbacks; validate state and exchange authorization codes using the configured Supabase flow.
- `/onboarding`: collect missing display name, username and required acknowledgements.
- Handle cancelled OAuth, expired links, callback errors and incomplete profiles.

## 8. User flows
### Login
```mermaid
flowchart TD
 A[Login] --> B[Enter credentials]
 B --> C{Authentication valid?}
 C -->|Yes| D[Feed or onboarding]
 C -->|No| E[Show error]
 E --> B
 A --> F[Google OAuth]
 F --> G{OAuth successful?}
 G -->|Yes| D
 G -->|No| E
```
### Registration
```mermaid
flowchart TD
 A[Create account] --> B[Enter details]
 B --> C{Validation passed?}
 C -->|No| B
 C -->|Yes| D[Create account]
 D --> E[Check email]
 E --> F[Verify email]
 F --> G[Complete profile if needed]
 G --> H[Home feed]
```
### Password recovery
```mermaid
flowchart TD
 A[Login] --> B[Forgot password]
 B --> C[Enter email]
 C --> D[Check email]
 D --> E[Open reset link]
 E --> F{Valid recovery session?}
 F -->|No| G[Request new link]
 G --> B
 F -->|Yes| H[Reset password]
 H --> I[Password updated]
 I --> J[Login]
```

## 9. Header and footer
| Element | Login | Register | Recovery pages |
|---|---|---|---|
| RecipeShare logo linking home | Yes | Yes | Yes |
| Main navigation / search | No | No | No |
| Food imagery | Yes | Yes | Optional |
| Full public footer | No | No | No |
| Privacy and Terms links | Yes | Yes | Yes |
| Help and Support | Optional | Optional | Yes |

## 10. Visual design
Login and registration: 50:50 desktop split-screen, warm white form panel and editorial food photography. Login banner: “Good food. Great connections.” Registration banner: “Every recipe has a story.” Registration benefits: discover global recipes, share creations, connect with home cooks, save favorites. Recovery screens: centered minimal card with key, email or lock icon. Mobile: single-column form; hide decorative imagery if necessary.

| Token | Proposed value |
|---|---|
| Primary | #D65B36 |
| Success / secondary | #58734B |
| Background | #FFFDF9 |
| Dark | #242720 |
| Border | #E5E2DD |
| Font | Plus Jakarta Sans |
| Form max width | 420px |
| Recovery card width | 360–420px |
| Input / button height | 48px |
| Input radius | 8px |
| Card radius | 16px |
| Heading | 32px |
| Body | 14–16px |
| Icons | Lucide React |

Verify WCAG AA contrast; darken the proposed primary color for white-text buttons if needed. Use visible focus, semantic labels, accessible errors, keyboard navigation and appropriate autocomplete attributes. Allow password manager use and pasting passwords.

## 11. React folder structure
```text
src/
  features/auth/
    pages/
      Login.jsx
      Register.jsx
      ForgotPassword.jsx
      ResetPassword.jsx
      CheckEmail.jsx
      AuthCallback.jsx
      Onboarding.jsx
    components/
      LoginForm.jsx
      RegisterForm.jsx
      ForgotPasswordForm.jsx
      ResetPasswordForm.jsx
      PasswordInput.jsx
      PasswordStrength.jsx
      GoogleAuthButton.jsx
      AuthHeader.jsx
      AuthFooter.jsx
      AuthBanner.jsx
    hooks/useAuth.js
    services/authService.js
    schemas/authSchema.js
  layouts/AuthLayout.jsx
```

## 12. Technology and security
- Supabase Auth: authentication, verification, recovery and session management.
- Google OAuth: social authentication.
- React Hook Form and Zod: form handling and validation.
- React Router: routes, protected routes and safe redirects.
- Tailwind CSS and Lucide React: UI.
- FastAPI: verify access tokens and enforce server-side authorization; never trust client-supplied roles or user IDs.
- Configure HTTPS, allowed callback URLs, recovery expiration, rate limits, production email delivery and secure session persistence.
- Keep service-role keys server-side. Never log passwords, tokens or recovery links.
- Prevent duplicate submissions; display loading, success, validation, expired-link and network-error states.

## 13. Acceptance criteria
- Users can register, verify email, complete onboarding, sign in and sign out.
- Google OAuth works for new and returning users, including cancellation and errors.
- Password recovery works end to end, including invalid and expired links.
- Protected pages reject unauthenticated access; external return URLs are rejected.
- Forms work on desktop and mobile, with keyboard and screen-reader support.
- Recovery responses do not disclose account existence.

## 14. Decisions to confirm
The visual tokens, Google OAuth, verification requirement, exact password policy, username rules, remember-me behavior and session revocation policy are proposed implementation choices. This document is a requirements specification, not implemented or tested authentication code.
