import fs from 'fs';
import path from 'path';
import { clerkClient } from '@clerk/nextjs/server';

const USERS_FILE = path.join(process.cwd(), 'data', 'users.json');

function getLocalUsers() {
  try {
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2), 'utf-8');
      return [];
    }
    const data = fs.readFileSync(USERS_FILE, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading users file:', err);
    return [];
  }
}

function saveLocalUsers(users) {
  try {
    const dir = path.dirname(USERS_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving users file:', err);
  }
}

export async function recordUserActivity(userData) {
  const localList = getLocalUsers();
  const existingIdx = localList.findIndex(u => u.email === userData.email || u.id === userData.id);

  const userRecord = {
    id: userData.id || `usr_${Date.now()}`,
    name: userData.name || (userData.firstName ? `${userData.firstName} ${userData.lastName || ''}`.trim() : 'साधक'),
    email: userData.email || '',
    imageUrl: userData.imageUrl || '',
    lastSignInAt: new Date().toISOString(),
    createdAt: userData.createdAt || new Date().toISOString(),
    role: userData.role || 'user',
  };

  let isNew = false;
  if (existingIdx >= 0) {
    localList[existingIdx] = {
      ...localList[existingIdx],
      ...userRecord,
      createdAt: localList[existingIdx].createdAt, // preserve original creation
    };
  } else {
    isNew = true;
    localList.unshift(userRecord);
  }

  saveLocalUsers(localList);
  return { user: userRecord, isNew };
}

export async function getAllRegisteredUsers() {
  const localUsers = getLocalUsers();

  // Try fetching from Clerk SDK
  try {
    const clerk = await clerkClient();
    const response = await clerk.users.getUserList({ limit: 100, orderBy: '-created_at' });
    const clerkList = response.data || response || [];

    if (Array.isArray(clerkList) && clerkList.length > 0) {
      return clerkList.map(u => {
        const primaryEmail = u.emailAddresses?.find(e => e.id === u.primaryEmailAddressId)?.emailAddress 
          || u.emailAddresses?.[0]?.emailAddress 
          || 'No email';
        const name = [u.firstName, u.lastName].filter(Boolean).join(' ') || u.username || 'साधक';

        return {
          id: u.id,
          name,
          email: primaryEmail,
          imageUrl: u.imageUrl,
          createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
          lastSignInAt: u.lastSignInAt ? new Date(u.lastSignInAt).toISOString() : (u.updatedAt ? new Date(u.updatedAt).toISOString() : new Date().toISOString()),
          role: u.publicMetadata?.role || 'user',
        };
      });
    }
  } catch (err) {
    console.warn('Clerk API users fetch fallback to local store:', err.message);
  }

  return localUsers;
}
