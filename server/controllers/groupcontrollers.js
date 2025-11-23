import pool from "../config/db.js";

export const createGroup = async (req, res) => {
  const { name, members } = req.body;
  const userId = req.user.id;

  if (!name || !Array.isArray(members) || members.length === 0) {
    return res.status(400).json({ message: "Group name and members are required" });
  }

  try {
    const [groupResult] = await pool.query(
      "INSERT INTO `groups` (name, creator_id) VALUES (?, ?)",
      [name, userId]
    );

    const groupId = groupResult.insertId;

    // Ensure no duplicates (in case creator is added manually in frontend)
    const uniqueMembers = new Set([userId, ...members]);

    const memberInserts = Array.from(uniqueMembers).map((memberId) => [groupId, memberId]);

    console.log("👥 Inserting members:", memberInserts);


    await pool.query(
      "INSERT INTO group_members (group_id, user_id) VALUES ?",
      [memberInserts]
    );

    res.status(201).json({ id: groupId, name, creator_id: userId, created_at: new Date() });
  } catch (err) {
    console.log("❌ Group creation error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// GET /groups
export const getGroupsOfUser = async (req, res) => {
  const userId = req.user.id;

  try {
    const [groups] = await pool.query(`
      SELECT g.id, g.name, g.creator_id, g.created_at, g.profilePic
      FROM \`groups\` g
      JOIN group_members gm ON gm.group_id = g.id
      WHERE gm.user_id = ?
    `, [userId]);

    res.json(groups);
  } catch (err) {
    console.error("Get groups error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const getGroupMessages = async (req, res) => {
  const groupId = req.params.id;

  try {
    const [messages] = await pool.query(
      "SELECT * FROM group_messages WHERE group_id = ? ORDER BY timestamp ASC",
      [groupId]
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch group messages" });
  }
};


export const getGroupMembers = async (req, res) => {
  const groupId = req.params.id;
  const [members] = await pool.query(
    "SELECT u.id, u.full_name FROM users u JOIN group_members gm ON u.id = gm.user_id WHERE gm.group_id = ?",
    [groupId]
  );
  res.json(members);
};

export const updateGroupProfile = async (req, res) => {
  const groupId = req.params.id;
  const userId = req.user.id;
  const { name } = req.body
  const profilePic = req.file?.path;

  try {
    // Check if the user is the creator
    const [[group]] = await pool.query(
      `SELECT creator_id FROM \`groups\` WHERE id = ?`,
      [groupId]
    );
    if (!group || group.creator_id !== userId) {
      return res.status(403).json({ message: "Only the creator can update profile picture." });
    }

    // Update the profilePic
    await pool.query(
      `UPDATE \`groups\` SET name = ?, profilePic = ? WHERE id = ?`,
      [name, profilePic, groupId]
    );

    res.json({ name, profilePic });
  } catch (err) {
    console.error("Group profile pic update error:", err);
    res.status(500).json({ message: "Failed to update group picture" });
  }
};




