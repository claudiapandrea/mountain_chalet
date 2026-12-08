export function authErrorMessage(code) {
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this e-mail already exists.";
    case "auth/weak-password":
      return "The password must have at least 6 characters.";
    case "auth/invalid-email":
      return "The e-mail address is not valid.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect e-mail or password.";
    case "auth/popup-closed-by-user":
      return "The Google window was closed before signing in.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";
    default:
      return "Something went wrong. Please try again.";
  }
}