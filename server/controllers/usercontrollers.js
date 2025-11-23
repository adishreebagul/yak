import pool from "../config/db.js";
import { connectedUsers } from "../socket.js";

export const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user.id; // MySQL uses 'id' instead of '_id' (MongoDB)

    // Fetch all users except the logged-in user
    const [contacts] = await pool.query(
      `SELECT u.id, u.full_name, u.email, u.status, u.profilePic
       FROM contacts c
       JOIN users u ON c.contact_id = u.id
       WHERE c.owner_id = ?`,
      [loggedInUserId]
    );

    res.status(200).json(contacts);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};


export const getUserStatus = async (req, res) => {
  const userId = req.params.id;

  try {
    const [rows] = await pool.query(
      "SELECT last_seen FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const isOnline = connectedUsers[userId] ? true : false;

    res.json({
      isOnline,
      lastSeen: rows[0].last_seen,
    });

  } catch (error) {
    console.error("Error getting user status:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


export const updateProfile = async (req, res) => {
  const userId = req.user.id;
  const { fullName } = req.body;
  const profilePic = req.file?.path || null;


  try {
    await pool.query(
      "UPDATE users SET full_name = ?, profilePic = ? WHERE id = ?",
      [fullName, profilePic, userId]
    );
    res.json({ fullName, profilePic });
  } catch (err) {
    console.error("Profile pic update failed:", err.message);
    res.status(500).json({ message: "Failed to update profile picture" });
  }
};

export const searchUsers = async (req, res) => {
  const q = req.query.q;
  const groupId = req.query.groupId;

  if (!groupId) {
    return res.status(400).json({ message: "groupId is required" });
  }

  try {
    const [results] = await pool.query(
      `
      SELECT id, full_name, profilePic
      FROM users
      WHERE full_name LIKE ?
        AND id NOT IN (
          SELECT user_id FROM group_members WHERE group_id = ?
        )
      `,
      [`%${q}%`, groupId]
    );

    res.json(results);
  } catch (err) {
    console.error("Search failed:", err);
    res.status(500).json({ message: "Search failed" });
  }
};



export const searchContacts = async (req, res) => {
  const { q } = req.query;
  try {
    const [users] = await pool.query(
      "SELECT id, full_name, email, profilePic, status, last_seen FROM users WHERE full_name LIKE ? LIMIT 10",
      [`%${q}%`]
    );
    res.json(users);
  } catch (err) {
    console.error("Search failed:", err.message);
    res.status(500).json({ error: "Search failed" });
  }
};
