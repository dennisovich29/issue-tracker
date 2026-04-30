/**
 * Centralised copy/text configuration for auth pages.
 * Edit here to update both Login and Register UI text in one place.
 */

export const AUTH_CONFIG = {
  login: {
    sideTitle: "Track every issue.\nShip with confidence.",
    sideDescription:
      "Your team's lightweight issue tracker. Create issues, assign reviewers, and follow progress in real time.",
    heading: "Sign in to your account",
    subheading: "Welcome back — enter your credentials to continue.",
    submitLabel: "Sign in",
    pendingLabel: "Signing in…",
    switchText: "Don't have an account?",
    switchLinkText: "Create one",
    switchHref: "/register",
  },
  register: {
    sideTitle: "Create your\nworkspace account.",
    sideDescription: "Get started in seconds. No credit card required.",
    heading: "Create account",
    subheading: "Fill in your details to get started.",
    submitLabel: "Create account",
    pendingLabel: "Creating account…",
    switchText: "Already a member?",
    switchLinkText: "Sign in",
    switchHref: "/login",
  },
};
