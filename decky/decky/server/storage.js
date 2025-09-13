// Database storage operations for DeckCraft
import { db } from './db.js';
import { users } from '../shared/schema.js';
import { eq } from 'drizzle-orm';

export const storage = {
  async upsertUser(userData) {
    try {
      // First try to find existing user
      const existingUser = await db.select().from(users).where(eq(users.id, userData.id));
      
      if (existingUser.length > 0) {
        // Update existing user
        await db.update(users)
          .set({
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            profileImageUrl: userData.profileImageUrl,
            updatedAt: new Date()
          })
          .where(eq(users.id, userData.id));
      } else {
        // Insert new user
        await db.insert(users).values({
          id: userData.id,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      
      return userData;
    } catch (error) {
      console.error('Error upserting user:', error);
      throw error;
    }
  },

  async getUserById(id) {
    try {
      const result = await db.select().from(users).where(eq(users.id, id));
      return result[0] || null;
    } catch (error) {
      console.error('Error getting user by ID:', error);
      throw error;
    }
  },

  async getUserByEmail(email) {
    try {
      const result = await db.select().from(users).where(eq(users.email, email));
      return result[0] || null;
    } catch (error) {
      console.error('Error getting user by email:', error);
      throw error;
    }
  }
};