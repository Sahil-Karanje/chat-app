import models from "../models/index.js";

// 🔹 Start or return existing 1-on-1 conversation
export const startConversation = async (req, res) => {
  const { userId1, userId2 } = req.body;

  try {
    // Check for existing 1-on-1 conversation
    const conversations = await models.Conversation.findAll({
      where: { isGroup: false },
      include: [
        {
          model: models.Participant,
          as: "Participants",
          where: { userId: [userId1, userId2] },
        },
      ],
    });

    const existing = conversations.find((conv) => {
      const ids = conv.Participants.map((p) => p.userId).sort();
      return ids.length === 2 && ids.includes(userId1) && ids.includes(userId2);
    });

    if (existing) {
      return res.json(existing);
    }

    // Create new conversation and participants
    const conversation = await models.Conversation.create({ isGroup: false });

    await models.Participant.bulkCreate([
      { userId: userId1, conversationId: conversation.id },
      { userId: userId2, conversationId: conversation.id },
    ]);

    // Fetch full conversation with user info
    const fullConversation = await models.Conversation.findOne({
      where: { id: conversation.id },
      include: [
        {
          model: models.Participant,
          as: "Participants",
          include: {
            model: models.User,
            as: "User",
            attributes: ["id", "username", "profile_pic"],
          },
        },
      ],
    });

    res.json(fullConversation);
  } catch (err) {
    console.error("Conversation creation error:", err);
    res.status(500).json({
      error: "Failed to start conversation",
      details: err.message,
    });
  }
};

// 🔹 Get all conversations for a user
// export const getUserConversations = async (req, res) => {
//   try {
//     const userId = req.params.userId;

//     const conversations = await models.Conversation.findAll({
//       where: { isGroup: false },
//       include: [
//         {
//           model: models.Participant,
//           as: "Participants",
//           include: {
//             model: models.User,
//             as: "User",
//             attributes: ["id", "username", "profile_pic"],
//           },
//         },
//       ],
//       order: [["updatedAt", "DESC"]],
//     });

//     res.json(conversations);
//   } catch (err) {
//     console.error("Fetch error:", err);
//     res.status(500).json({
//       error: "Failed to fetch conversations",
//       details: err.message,
//     });
//   }
// };

export const getUserConversations = async (req, res) => {
  try {
    const userId = req.params.userId;

    const conversations = await models.Conversation.findAll({
      where: {
        isGroup: false,
        // ✅ Only include conversations where this user is a participant
        id: {
          [models.Sequelize.Op.in]: models.Sequelize.literal(`(
            SELECT "conversationId"
            FROM "Participants"
            WHERE "userId" = ${userId}
          )`),
        },
      },
      include: [
        {
          model: models.Participant,
          as: "Participants",
          include: {
            model: models.User,
            as: "User",
            attributes: ["id", "username", "profile_pic"],
          },
        },
      ],
      order: [["updatedAt", "DESC"]],
    });

    res.json(conversations);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({
      error: "Failed to fetch conversations",
      details: err.message,
    });
  }
};


// 🔹 Get full conversation by ID
export const getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const conversation = await models.Conversation.findOne({
      where: { id: conversationId },
      include: [
        {
          model: models.Participant,
          as: "Participants",
          include: {
            model: models.User,
            as: "User",
            attributes: ["id", "username", "profile_pic"],
          },
        },
      ],
    });

    if (!conversation) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    res.json(conversation);
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({
      error: "Failed to fetch conversation",
      details: err.message,
    });
  }
};
