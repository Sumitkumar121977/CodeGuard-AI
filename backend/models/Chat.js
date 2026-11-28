
const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const User = require("./User");

const Chat = sequelize.define(
    "Chat",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: "user_id",
            references: {
                model: "users",
                key: "id",
            },
        },

        reviewId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            field: "review_id",
        },

        title: {
            type: DataTypes.STRING(200),
            allowNull: false,
            defaultValue: "New Chat",
        },

        messages: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: [],
        },
    },
    {
        tableName: "chats",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

User.hasMany(Chat, {
    foreignKey: "userId",
    as: "chats",
});

Chat.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

module.exports = Chat;

