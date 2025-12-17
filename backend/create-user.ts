import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

interface User {
  username: string;
  email: string;
  password: string;
}

const dbPath = path.resolve(__dirname, 'users.json');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Helper for prompting
const question = (query: string): Promise<string> => {
  return new Promise((resolve) => rl.question(query, resolve));
};

async function createUser() {
  console.log('--- Create New User ---');

  const username = await question('Username: ');
  const email = await question('Email: ');
  const password = await question('Password: ');

  if (!username || !email || !password) {
    console.error('Error: All fields are required.');
    rl.close();
    return;
  }

  // Read existing file
  let users: User[] = [];
  try {
    const rawData = fs.readFileSync(dbPath, 'utf-8');
    users = JSON.parse(rawData);
  } catch (error) {
    // If file doesn't exist or is empty, start fresh
    users = [];
  }

  // Check duplicates
  const exists = users.find(
    (u) => u.username === username || u.email === email,
  );
  if (exists) {
    console.error('Error: User with this username or email already exists.');
    rl.close();
    return;
  }

  // Add user
  const newUser: User = { username, email, password };
  users.push(newUser);

  // Write back to file
  fs.writeFileSync(dbPath, JSON.stringify(users, null, 2));

  console.log('Success! User added to users.json');
  rl.close();
}

createUser();
