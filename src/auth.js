const USERS_KEY = "algoarena_users";
const CURRENT_USER_KEY = "algoarena_currentUser";

// Default skill categories
const DEFAULT_SKILLS = {
  Arrays: 0,
  Strings: 0,
  Stacks: 0,
  "Linked Lists": 0,
  Trees: 0,
  "Dynamic Programming": 0,
  Graphs: 0,
  Heaps: 0,
};

// Default progress for new and existing users
function getDefaultProgress() {
  return {
    currentStreak: 0,
    totalXP: 0,
    accuracy: 0,
    problemsSolved: 0,
    solvedProblems: [],
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    topicSolved: {},
    skills: { ...DEFAULT_SKILLS },
  };
}

// Get all registered users
export function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

// Get logged-in user
export function getCurrentUser() {
  const email = localStorage.getItem(CURRENT_USER_KEY);

  if (!email) {
    return null;
  }

  const user = getUsers().find(
    (user) => user.email === email
  );

  if (!user) return null;

  return {
    ...user,
    progress: {
      ...getDefaultProgress(),
      ...(user.progress || {}),
      skills: {
        ...DEFAULT_SKILLS,
        ...(user.progress?.skills || {}),
      },
    },
  };
}

// Register new user
export function signupUser(name, email, password) {
  const users = getUsers();

  const existingUser = users.find(
    (user) => user.email === email
  );

  if (existingUser) {
    return {
      success: false,
      message: "Email already registered.",
    };
  }

  const newUser = {
    name,
    email,
    password,
    progress: getDefaultProgress(),
  };

  users.push(newUser);

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, email);

  return { success: true };
}

// Login user
export function loginUser(email, password) {
  const users = getUsers();

  const user = users.find(
    (item) => item.email === email && item.password === password
  );

  if (!user) {
    return {
      success: false,
      message: "Invalid email or password.",
    };
  }

  // Add missing progress fields for older accounts
  user.progress = {
    ...getDefaultProgress(),
    ...(user.progress || {}),
    skills: {
      ...DEFAULT_SKILLS,
      ...(user.progress?.skills || {}),
    },
  };

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, email);

  return { success: true };
}

// Logout user
export function logoutUser() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

// Update logged-in user's progress
export function updateUserProgress(updateFunction) {
  const users = getUsers();
  const email = localStorage.getItem(CURRENT_USER_KEY);

  if (!email) return false;

  const userIndex = users.findIndex(
    (user) => user.email === email
  );

  if (userIndex === -1) return false;

  const user = users[userIndex];

  const currentProgress = {
    ...getDefaultProgress(),
    ...(user.progress || {}),
    skills: {
      ...DEFAULT_SKILLS,
      ...(user.progress?.skills || {}),
    },
  };

  const updates = updateFunction(currentProgress);

  user.progress = {
    ...currentProgress,
    ...(updates || {}),
    skills: {
      ...currentProgress.skills,
      ...(updates?.skills || {}),
    },
  };

  users[userIndex] = user;

  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  return true;
}