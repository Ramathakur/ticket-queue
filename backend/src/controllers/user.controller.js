const db = require("../config/database");

const getUsers = (req, res) => {
  try {
    const users = db
      .prepare(
        `
      SELECT
        id,
        name,
        email
      FROM users
      ORDER BY name ASC
    `,
      )
      .all();

    return res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { getUsers };
