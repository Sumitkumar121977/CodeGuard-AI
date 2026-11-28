const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/database");
const User = require("./User");

const Review = sequelize.define(
    "Review",
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            field: "user_id",
            references: {
                model: "users",
                key: "id"
            }
        },

        fileName: {
            type: DataTypes.STRING(255),
            allowNull: false,
            defaultValue: "Pasted code",
            field: "file_name"
        },

        language: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        sourceCode: {
            type: DataTypes.TEXT,
            allowNull: false,
            field: "source_code"
        },

        overallAssessment: {
            type: DataTypes.TEXT,
            allowNull: true,
            field: "overall_assessment"
        },

        score: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 0,
            validate: {
                min: 0,
                max: 100
            }
        },

        issues: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        strengths: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        limitations: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: []
        },

        severityCounts: {
            type: DataTypes.JSONB,
            allowNull: false,
            defaultValue: {},
            field: "severity_counts"
        }
    },
    {
        tableName: "reviews",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at"
    }
);

// One user can have many reviews.
User.hasMany(Review, {
    foreignKey: "userId",
    as: "reviews"
});

Review.belongsTo(User, {
    foreignKey: "userId",
    as: "user"
});

module.exports = Review;